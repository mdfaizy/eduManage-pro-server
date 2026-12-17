import { z } from "zod";
import { email, code } from "../auth/auth.validation.js";
export const id = z.coerce.number().int().positive().max(2147483647);
export const page = z.object({ page: id.max(100000).default(1), limit: id.max(100).default(25) });
const text = z.string().trim().min(1).max(191);
const phone = z
  .string()
  .trim()
  .regex(/^[+0-9 ()-]{7,30}$/);
export const profile = z
  .object({
    name: text,
    email,
    phone: phone.nullable(),
    address: z.string().trim().max(500).nullable(),
    city: text.nullable(),
    state: text.nullable(),
    pincode: z
      .string()
      .regex(/^\d{6}$/)
      .nullable(),
    board: text.nullable(),
    logo: z.string().url().max(2048).startsWith("https://").nullable(),
    slug: z
      .string()
      .regex(/^[a-z0-9-]{1,100}$/)
      .nullable(),
    timezone: text.refine((t) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone: t });
        return true;
      } catch {
        return false;
      }
    }),
  })
  .partial()
  .strict();
export const create = profile.extend({
  name: text,
  email,
  code: code.regex(/^[A-Z0-9_-]+$/).optional(),
});
export const request = z.object({ schoolName: text, email, phone, notes: text.optional() }).strict();
export const admin = z
  .object({ adminName: text, adminEmail: email, adminPermissions: z.array(text).max(250) })
  .strict();
export const approval = admin
  .extend({ planId: id, trial: z.boolean(), code: code.regex(/^[A-Z0-9_-]+$/).optional() })
  .strict();
export const reason = z.object({ reason: text }).strict();
export const search = page
  .extend({
    search: text.optional(),
    status: z.enum(["PENDING", "ACTIVE", "BLOCKED"]).optional(),
    deleted: z.enum(["true", "false"]).default("false"),
  })
  .strict();
