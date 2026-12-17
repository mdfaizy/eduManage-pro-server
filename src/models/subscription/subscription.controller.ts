import type { RequestHandler } from "express";
import prisma from "../../config/prisma.js";
import { principal, schoolActor } from "../../middlewares/permission.middleware.js";
import { id, page, reason } from "../school/school.validation.js";
import { transactionView } from "./subscription.types.js";
import * as input from "./subscription.validation.js";
import * as service from "./subscription.service.js";
import { usage, current, limits } from "../plan/entitlements.js";

export const subscriptions = {
  async create(req, res) {
    const { planId, trial } = input.start.parse(req.body);
    const data = await service.start(principal(res).id, id.parse(req.params.schoolId), planId, trial);
    res.status(201).json({ success: true, data });
  },
  async change(req, res) {
    const data = await service.requestChange(
      principal(res).id,
      id.parse(req.params.schoolId),
      input.change.parse(req.body),
    );
    res.status(201).json({ success: true, data });
  },
  async cancel(req, res) {
    await service.cancel(
      principal(res).id,
      id.parse(req.params.schoolId),
      id.parse(req.params.id),
      reason.parse(req.body).reason,
    );
    res.json({ success: true });
  },
  async process(req, res) {
    await service.processSchool(id.parse(req.params.schoolId), principal(res).id);
    res.json({ success: true });
  },
  async settle(req, res) {
    const data = await service.settle(
      principal(res).id,
      id.parse(req.params.schoolId),
      id.parse(req.params.id),
      input.payment.parse(req.body),
    );
    res.json({ success: true, data });
  },
  async refund(req, res) {
    await service.recordRefund(
      principal(res).id,
      id.parse(req.params.schoolId),
      id.parse(req.params.id),
      input.refund.parse(req.body),
    );
    res.json({ success: true });
  },
  async history(req, res) {
    const schoolId = req.params.schoolId ? id.parse(req.params.schoolId) : schoolActor(res).schoolId;
    const { limit, page: p } = page.strict().parse(req.query);
    const filter = {
      where: { schoolId },
      orderBy: { id: "desc" as const },
      take: limit,
      skip: (p - 1) * limit,
    };
    const [terms, changes] = await prisma.$transaction([
      prisma.schoolSubscription.findMany(filter),
      prisma.subscriptionChange.findMany(filter),
    ]);
    res.json({ success: true, data: { terms, changes } });
  },
  async billing(req, res) {
    const schoolId = schoolActor(res).schoolId;
    const { limit, page: p } = page.strict().parse(req.query);
    const data = await prisma.subscriptionTransaction.findMany({
      where: { schoolId },
      select: transactionView,
      orderBy: { id: "desc" },
      take: limit,
      skip: (p - 1) * limit,
    });
    res.json({ success: true, data });
  },
  async current(_req, res) {
    const schoolId = schoolActor(res).schoolId;
    const subscription = await current(schoolId);
    res.json({
      success: true,
      data: { subscription, limits: limits(subscription.plan), usage: await usage(prisma, schoolId) },
    });
  },
} satisfies Record<string, RequestHandler>;
