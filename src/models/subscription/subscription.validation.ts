import { z } from "zod";
import { money, currency } from "../plan/plan.validation.js";
import { id } from "../school/school.validation.js";
export const start = z.object({ planId: id, trial: z.boolean() }).strict();
export const change = z
  .object({
    fromSubscriptionId: id,
    planId: id,
    changeType: z.enum(["RENEWAL", "UPGRADE", "DOWNGRADE", "TRIAL_CONVERSION"]),
  })
  .strict();
export const payment = z
  .object({
    subscriptionId: id,
    reference: z.string().uuid(),
    amount: money,
    currency,
    paymentId: z.string().trim().min(1).max(150),
    status: z.enum(["SUCCESS", "FAILED"]),
  })
  .strict();
export const refund = payment
  .omit({ status: true })
  .extend({ reason: z.string().trim().min(1).max(191) })
  .strict();
