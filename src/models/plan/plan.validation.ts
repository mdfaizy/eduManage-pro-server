import { z } from "zod";
import { BillingCycle } from "../../generated/prisma/index.js";

export const money = z
  .union([z.number().finite(), z.string()])
  .transform(String)
  .pipe(z.string().regex(/^(0|[1-9]\d{0,9})(\.\d{1,2})?$/));
export const currency = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{3}$/);
const limit = z.number().int().positive().max(2147483647);
const features = z
  .object({
    modules: z.record(z.string(), z.boolean()).optional(),
    staffLimit: limit.nullable().optional(),
  })
  .catchall(z.boolean());
export const createPlanSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{2,30}$/),
    price: money,
    currency: currency.optional(),
    billingCycle: z.nativeEnum(BillingCycle),
    description: z.string().max(1000).nullable().optional(),
    trialDays: z.number().int().min(0).max(365).optional(),
    studentLimit: limit.nullable().optional(),
    teacherLimit: limit.nullable().optional(),
    adminLimit: limit.nullable().optional(),
    classLimit: limit.nullable().optional(),
    storageLimit: money.nullable().optional(),
    features: features.optional(),
    sortOrder: z.number().int().optional(),
    isActive: z.boolean().optional(),
  })
  .strict();
export const updatePlanSchema = createPlanSchema.partial().refine((v) => Object.keys(v).length > 0);
export const planStatusSchema = z.object({ isActive: z.boolean() }).strict();
export const planQuerySchema = z
  .object({
    isActive: z
      .enum(["true", "false"])
      .transform((v) => v === "true")
      .optional(),
    billingCycle: z.nativeEnum(BillingCycle).optional(),
  })
  .strict();
export type CreatePlanValidation = z.infer<typeof createPlanSchema>;
export type UpdatePlanValidation = z.infer<typeof updatePlanSchema>;
