import { randomUUID } from "node:crypto";
import type { z } from "zod";
import { Prisma, type Plan, type SchoolSubscription } from "../../generated/prisma/index.js";
import prisma, { type SchoolTx } from "../../config/prisma.js";
import { ApiError } from "../../middlewares/error.middleware.js";
import { schoolLock, audit } from "../school/school.repository.js";
import { checkFit } from "../plan/entitlements.js";
import { manual, transactionView } from "./subscription.types.js";
import type { change, payment, refund } from "./subscription.validation.js";

const conflict = (message: string) => new ApiError(409, message);
const effective = ["ACTIVE", "TRIAL"] as const;
const decimal = Prisma.Decimal;

export function endOfTerm(start: Date, cycle: Plan["billingCycle"]) {
  if (!cycle || cycle === "LIFETIME") throw conflict("A finite billing cycle is required");
  const months = { MONTHLY: 1, QUARTERLY: 3, HALF_YEARLY: 6, YEARLY: 12 }[cycle];
  const end = new Date(start);
  end.setUTCDate(1);
  end.setUTCMonth(end.getUTCMonth() + months + 1, 0);
  end.setUTCDate(Math.min(start.getUTCDate(), end.getUTCDate()));
  return end;
}
export function prorate(
  old: SchoolSubscription,
  price: Prisma.Decimal,
  at: Date,
  originalPeriodMs?: number,
) {
  const duration = originalPeriodMs ?? old.endDate.getTime() - old.startDate.getTime();
  const left = old.endDate.getTime() - at.getTime();
  if (duration <= 0 || left <= 0 || left > duration) throw conflict("Invalid remaining term");
  const portion = new decimal(left).div(duration);
  const credit = old.priceAtPurchase.mul(portion).toDecimalPlaces(2, decimal.ROUND_HALF_UP);
  const charge = price.mul(portion).toDecimalPlaces(2, decimal.ROUND_HALF_UP);
  return { credit, amount: charge.minus(credit), left, duration };
}
async function activePlan(tx: SchoolTx, id: number) {
  const plan = await tx.plan.findUnique({ where: { id, isActive: true } });
  if (!plan) throw conflict("Plan unavailable");
  return plan;
}
async function invoice(tx: SchoolTx, actor: number, sub: SchoolSubscription, amount: Prisma.Decimal) {
  const row = await tx.subscriptionTransaction.create({
    data: {
      schoolId: sub.schoolId,
      subscriptionId: sub.id,
      amount,
      currency: sub.currency,
      gateway: manual,
      reference: randomUUID(),
    },
    select: transactionView,
  });
  await audit(tx, actor, sub.schoolId, "invoice.created", "SubscriptionTransaction", row.id, {
    amount: amount.toFixed(2),
    currency: sub.currency,
    subscriptionId: sub.id,
  });
  return row;
}
async function noPending(tx: SchoolTx, schoolId: number) {
  if (await tx.schoolSubscription.count({ where: { schoolId, status: "PENDING_PAYMENT" } }))
    throw conflict("Resolve the pending subscription first");
}
export async function initial(
  tx: SchoolTx,
  actor: number,
  schoolId: number,
  planId: number,
  trial: boolean,
) {
  const school = await schoolLock(tx, schoolId);
  if (school.status !== "ACTIVE") throw conflict("Activate the school before assigning a plan");
  const now = new Date();
  await reconcile(tx, schoolId, now, actor);
  await noPending(tx, schoolId);
  if (
    await tx.schoolSubscription.count({
      where: { schoolId, ...(trial ? {} : { status: { in: [...effective] } }) },
    })
  )
    throw conflict("Existing subscription or previous trial");
  const plan = await activePlan(tx, planId);
  await checkFit(tx, schoolId, plan);
  if (trial && !plan.trialDays) throw conflict("Trial unavailable");
  const free = trial || plan.price.isZero();
  const sub = await tx.schoolSubscription.create({
    data: {
      schoolId,
      planId,
      startDate: now,
      endDate: trial
        ? new Date(now.getTime() + plan.trialDays * 86400000)
        : endOfTerm(now, plan.billingCycle),
      status: trial ? "TRIAL" : free ? "ACTIVE" : "PENDING_PAYMENT",
      currency: plan.currency,
      priceAtPurchase: trial ? new decimal(0) : plan.price,
    },
  });
  const transaction = free ? null : await invoice(tx, actor, sub, plan.price);
  await audit(tx, actor, schoolId, "subscription.started", "SchoolSubscription", sub.id, {
    status: sub.status,
    planId,
  });
  return { subscription: sub, transaction };
}
export function start(actor: number, schoolId: number, planId: number, trial: boolean) {
  return prisma.$transaction((tx) => initial(tx, actor, schoolId, planId, trial));
}

export function requestChange(actor: number, schoolId: number, input: z.infer<typeof change>) {
  return prisma.$transaction(async (tx) => {
    const school = await schoolLock(tx, schoolId);
    if (school.status !== "ACTIVE") throw conflict("School inactive");
    const now = new Date();
    await reconcile(tx, schoolId, now, actor);
    await noPending(tx, schoolId);
    const old = await tx.schoolSubscription.findFirst({
      where: {
        id: input.fromSubscriptionId,
        schoolId,
        status: { in: [...effective] },
        startDate: { lte: now },
        endDate: { gt: now },
      },
      include: { plan: true },
    });
    if (!old) throw conflict("Current subscription required");
    const plan = await activePlan(tx, input.planId);
    const type = input.changeType;
    if (
      plan.currency !== old.currency ||
      (old.status === "TRIAL") !== (type === "TRIAL_CONVERSION") ||
      (type === "RENEWAL" && old.planId !== plan.id)
    )
      throw conflict("Invalid subscription transition");
    if (type === "UPGRADE" || type === "DOWNGRADE") {
      if (
        plan.id === old.planId ||
        plan.billingCycle !== old.plan.billingCycle ||
        (type === "UPGRADE" ? !plan.price.gt(old.priceAtPurchase) : !plan.price.lt(old.priceAtPurchase))
      )
        throw conflict("Change requires comparable plan prices and cycles");
    }
    await checkFit(tx, schoolId, plan);
    const future = type === "RENEWAL" || type === "DOWNGRADE";
    const startDate = future ? old.endDate : now;
    // Successive upgrades remain priced against the original billing interval.
    const previous =
      type === "UPGRADE"
        ? await tx.subscriptionChange.findFirst({
            where: { schoolId, toSubscriptionId: old.id, changeType: "UPGRADE", status: "COMPLETED" },
            select: { prorationDetails: true },
          })
        : null;
    const details = previous?.prorationDetails;
    const duration =
      details &&
      typeof details === "object" &&
      !Array.isArray(details) &&
      typeof details.totalMs === "number"
        ? details.totalMs
        : undefined;
    const period = type === "UPGRADE" ? prorate(old, plan.price, now, duration) : null;
    const payableAmount = period?.amount ?? plan.price;
    const sub = await tx.schoolSubscription.create({
      data: {
        schoolId,
        planId: plan.id,
        status: "PENDING_PAYMENT",
        priceAtPurchase: plan.price,
        currency: plan.currency,
        startDate,
        endDate: period ? old.endDate : endOfTerm(startDate, plan.billingCycle),
      },
    });
    const transaction = payableAmount.isZero() ? null : await invoice(tx, actor, sub, payableAmount);
    const row = await tx.subscriptionChange.create({
      data: {
        schoolId,
        fromSubscriptionId: old.id,
        toSubscriptionId: sub.id,
        oldPlanId: old.planId,
        newPlanId: plan.id,
        oldPlanName: old.plan.name,
        newPlanName: plan.name,
        oldPlanPrice: old.priceAtPurchase,
        newPlanPrice: plan.price,
        currency: plan.currency,
        changeType: type,
        requestedById: actor,
        effectiveAt: startDate,
        transactionId: transaction?.id,
        payableAmount,
        creditAmount: period?.credit ?? 0,
        prorationDetails: period ? { remainingMs: period.left, totalMs: period.duration } : undefined,
        status: transaction ? "PENDING" : "SCHEDULED",
      },
    });
    await audit(tx, actor, schoolId, "change.requested", "SubscriptionChange", row.id, {
      type,
      subscriptionId: sub.id,
    });
    if (!transaction) await reconcile(tx, schoolId, now, actor);
    return {
      change: await tx.subscriptionChange.findUniqueOrThrow({ where: { id: row.id } }),
      transaction,
    };
  });
}
async function activate(
  tx: SchoolTx,
  actor: number | null,
  sub: SchoolSubscription,
  now: Date,
  from?: number,
) {
  if (sub.endDate <= now || sub.startDate > now) throw conflict("Outside activation period");
  const schoolId = sub.schoolId;
  const plan = await tx.plan.findUniqueOrThrow({ where: { id: sub.planId } });
  await checkFit(tx, schoolId, plan);
  let startDate = sub.startDate;
  let endDate = sub.endDate;
  if (!from) {
    startDate = now;
    endDate = endOfTerm(now, plan.billingCycle);
  }
  if (from) {
    const previous = await tx.schoolSubscription.findUniqueOrThrow({ where: { id: from, schoolId } });
    if (previous.status === "CANCELLED") throw conflict("Source cancelled");
    if (previous.endDate > now) {
      if (previous.startDate >= now) throw conflict("Term just started, retry change");
      startDate = now;
      if (sub.endDate > previous.endDate) endDate = endOfTerm(now, plan.billingCycle);
      await tx.schoolSubscription.update({
        where: { id: from, schoolId },
        data: { status: "CANCELLED", endDate: now },
      });
      await audit(tx, actor, schoolId, "subscription.replaced", "SchoolSubscription", from, {
        originalEnd: previous.endDate.toISOString(),
      });
    }
  }
  if (await tx.schoolSubscription.count({ where: { schoolId, status: { in: [...effective] } } }))
    throw conflict("Subscription overlap");
  await tx.schoolSubscription.update({
    where: { id: sub.id, schoolId, status: "PENDING_PAYMENT" },
    data: { status: "ACTIVE", startDate, endDate },
  });
  await audit(tx, actor, schoolId, "subscription.activated", "SchoolSubscription", sub.id);
}
// Called only while holding this school's row lock.
async function reconcile(tx: SchoolTx, schoolId: number, now: Date, actor: number | null) {
  const expired = await tx.schoolSubscription.findMany({
    where: { schoolId, status: { in: [...effective] }, endDate: { lte: now } },
  });
  for (const sub of expired) {
    await tx.schoolSubscription.update({ where: { id: sub.id }, data: { status: "EXPIRED" } });
    await audit(tx, actor, schoolId, "subscription.expired", "SchoolSubscription", sub.id);
  }
  const due = await tx.subscriptionChange.findMany({
    where: { schoolId, status: "SCHEDULED", effectiveAt: { lte: now } },
    include: { toSubscription: true, transaction: true },
  });
  for (const row of due) {
    const sub = row.toSubscription;
    if (!sub || (!row.payableAmount.isZero() && row.transaction?.status !== "SUCCESS"))
      throw conflict("Unsettled change");
    if (sub.endDate <= now) {
      await tx.schoolSubscription.update({ where: { id: sub.id }, data: { status: "EXPIRED" } });
      await tx.subscriptionChange.update({
        where: { id: row.id },
        data: { status: "FAILED", failureReason: "Period elapsed before activation" },
      });
      await audit(tx, actor, schoolId, "change.elapsed", "SubscriptionChange", row.id);
      continue;
    }
    await activate(tx, actor, sub, now, row.fromSubscriptionId);
    await tx.subscriptionChange.update({
      where: { id: row.id },
      data: { status: "COMPLETED", completedAt: now },
    });
    await audit(tx, actor, schoolId, "change.completed", "SubscriptionChange", row.id);
  }
}
export function processSchool(schoolId: number, actor: number | null) {
  return prisma.$transaction(async (tx) => {
    const school = await schoolLock(tx, schoolId);
    if (school.status !== "ACTIVE") throw conflict("School inactive");
    await reconcile(tx, schoolId, new Date(), actor);
  });
}
export async function processDue() {
  const now = new Date();
  const rows = await prisma.school.findMany({
    where: {
      status: "ACTIVE",
      deletedAt: null,
      OR: [
        { subscriptions: { some: { status: { in: [...effective] }, endDate: { lte: now } } } },
        { subscriptionChanges: { some: { status: "SCHEDULED", effectiveAt: { lte: now } } } },
      ],
    },
    select: { id: true },
  });
  for (const row of rows) {
    try {
      await processSchool(row.id, null);
    } catch {
      console.error("Subscription reconciliation pending for school", row.id);
    }
  }
}
export function cancel(actor: number, schoolId: number, id: number, reason: string) {
  return prisma.$transaction(async (tx) => {
    await schoolLock(tx, schoolId);
    const sub = await tx.schoolSubscription.findUnique({
      where: { id, schoolId },
      include: { transactions: true },
    });
    if (!sub) throw new ApiError(404, "Subscription not found");
    if (sub.status === "CANCELLED") return;
    if (
      sub.status === "EXPIRED" ||
      (sub.status === "PENDING_PAYMENT" && sub.transactions.some((t) => t.status === "SUCCESS"))
    )
      throw conflict("Review settled or expired term");
    if (sub.status !== "PENDING_PAYMENT") await noPending(tx, schoolId);
    await tx.schoolSubscription.update({ where: { id, schoolId }, data: { status: "CANCELLED" } });
    await tx.subscriptionTransaction.updateMany({
      where: { schoolId, subscriptionId: id, status: "PENDING" },
      data: { status: "FAILED" },
    });
    await tx.subscriptionChange.updateMany({
      where: { schoolId, toSubscriptionId: id, status: { in: ["SCHEDULED", "PENDING"] } },
      data: { status: "CANCELLED", reason },
    });
    await audit(tx, actor, schoolId, "subscription.cancelled", "SchoolSubscription", id, { reason });
  });
}
export function settle(actor: number, schoolId: number, id: number, input: z.infer<typeof payment>) {
  return prisma.$transaction(async (tx) => {
    const school = await schoolLock(tx, schoolId);
    const row = await tx.subscriptionTransaction.findUnique({
      where: { id, schoolId },
      include: { subscription: true, change: true },
    });
    if (!row || !row.subscription || row.gateway !== manual)
      throw new ApiError(404, "Manual invoice not found");
    const sub = row.subscription;
    if (
      input.reference !== row.reference ||
      input.subscriptionId !== sub.id ||
      row.currency !== input.currency ||
      sub.currency !== row.currency ||
      !row.amount.equals(input.amount) ||
      !row.amount.equals(row.change?.payableAmount ?? sub.priceAtPurchase) ||
      (row.change && row.change.toSubscriptionId !== sub.id)
    )
      throw conflict("Invoice mismatch");
    if (row.status === input.status && row.gatewayPaymentId === input.paymentId)
      return { id, status: row.status };
    if (row.status !== "PENDING" || sub.status !== "PENDING_PAYMENT" || school.status !== "ACTIVE")
      throw conflict("Invoice unavailable");
    const now = new Date();
    if (input.status === "SUCCESS" && sub.endDate <= now) throw conflict("Payment window closed");
    await tx.subscriptionTransaction.update({
      where: { id, schoolId },
      data: { status: input.status, gatewayPaymentId: input.paymentId },
    });
    if (input.status === "FAILED") {
      await tx.schoolSubscription.update({ where: { id: sub.id }, data: { status: "CANCELLED" } });
      if (row.change)
        await tx.subscriptionChange.update({
          where: { id: row.change.id },
          data: { status: "FAILED", failureReason: "Payment failed" },
        });
    } else {
      if (row.change)
        await tx.subscriptionChange.update({
          where: { id: row.change.id },
          data: { status: "SCHEDULED" },
        });
      await reconcile(tx, schoolId, now, actor);
      if (!row.change) await activate(tx, actor, sub, now);
    }
    await audit(tx, actor, schoolId, "payment." + input.status, "SubscriptionTransaction", id, {
      subscriptionId: sub.id,
      amount: row.amount.toFixed(2),
      currency: row.currency,
    });
    return { id, status: input.status };
  });
}
export function recordRefund(
  actor: number,
  schoolId: number,
  id: number,
  input: z.infer<typeof refund>,
) {
  return prisma.$transaction(async (tx) => {
    await schoolLock(tx, schoolId, true);
    const row = await tx.subscriptionTransaction.findUnique({
      where: { id, schoolId },
      include: { subscription: true },
    });
    if (
      !row ||
      row.gateway !== manual ||
      !row.subscription ||
      row.subscriptionId !== input.subscriptionId ||
      row.reference !== input.reference ||
      row.gatewayPaymentId !== input.paymentId ||
      row.currency !== input.currency ||
      !row.amount.equals(input.amount)
    )
      throw conflict("Refund mismatch");
    if (row.status === "REFUNDED") return;
    if (
      row.status !== "SUCCESS" ||
      !["CANCELLED", "EXPIRED", "PENDING_PAYMENT"].includes(row.subscription.status)
    )
      throw conflict("Close the settled term first");
    if (row.subscription.status === "PENDING_PAYMENT") {
      await tx.schoolSubscription.update({
        where: { id: row.subscription.id, schoolId },
        data: { status: "CANCELLED" },
      });
      await tx.subscriptionChange.updateMany({
        where: { schoolId, transactionId: id, status: "SCHEDULED" },
        data: { status: "CANCELLED", reason: input.reason },
      });
    }
    await tx.subscriptionTransaction.update({ where: { id, schoolId }, data: { status: "REFUNDED" } });
    await audit(tx, actor, schoolId, "payment.REFUNDED", "SubscriptionTransaction", id, {
      reason: input.reason,
      amount: row.amount.toFixed(2),
      currency: row.currency,
    });
  });
}
