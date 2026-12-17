import { z } from "zod";

export const email = z.string().trim().email().max(191).toLowerCase();
export const code = z.string().trim().min(1).max(191).toUpperCase();
export const mobile = z.string().trim().max(32)
  .transform(v => v.replace(/[ ()-]/g, "").replace(/^(?:\+?91|0)(?=\d{10}$)/, ""))
  .pipe(z.string().regex(/^\d{10}$/));
export const password = z.string().min(12).refine(v => Buffer.byteLength(v)<=72 && /[a-zA-Z]/.test(v) && /\d/.test(v));
export const login = z.object({
  schoolCode:code.optional(), mobile:mobile.optional(), email:email.optional(),
  password:z.string().min(1).refine(v => Buffer.byteLength(v)<=72)
}).refine(v => Boolean(v.mobile)!==Boolean(v.email));
export const registration = z.object({
  schoolCode:code.optional(),schoolName:z.string().trim().min(1).max(191),schoolEmail:email,
  adminName:z.string().trim().min(1).max(191),adminEmail:email,password
});
export const reset = z.object({token:z.string().min(20).max(256),password});
export const change = z.object({currentPassword:z.string().min(1).max(72),newPassword:password});
