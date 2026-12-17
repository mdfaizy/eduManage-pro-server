import * as base from "../academic/core.js";
export {
  z,
  id,
  param,
  name,
  key,
  read,
  allow,
  invalid,
  conflict,
  requireRow,
  teacher,
  family,
  student,
  employed,
  paging,
  page,
} from "../academic/core.js";
import prisma from "../../config/prisma.js";
import type { RequestHandler, Request } from "express";
import { schoolActor } from "../../middlewares/permission.middleware.js";
import { schoolLock, audit } from "../school/school.repository.js";
import { current, enabled } from "../plan/entitlements.js";
import { ApiError } from "../../middlewares/error.middleware.js";
import { sendEmail } from "../../utils/sendEmail.js";
import { requireLiveActor } from "../auth/auth.repository.js";
export type Reader = base.Ctx;
export type Ctx = Reader & {
  rollback?: Array<() => Promise<void>>;
  commit?: Array<() => Promise<void>>;
  outbox: { userId: number; email: string; token: string }[];
  actor: ReturnType<typeof schoolActor>;
};
export const email = base.z.string().trim().toLowerCase().email().max(191);
export { mobile as phone } from "../auth/auth.validation.js";
export const date = base.z.iso.date().transform((d) => new Date(d));
export const dob = date.refine((d) => d <= new Date());
export const gender = base.z.enum(["MALE", "FEMALE", "OTHER"]);
export const directory = base.paging.extend({ search: base.name.optional() });
export const deny = () => new ApiError(403, "Permission denied");
export async function feature(c: Reader, key: string) {
  const { plan } = await current(c.schoolId, c.tx);
  if (!enabled(plan.features, key)) throw deny();
}
export async function event(
  c: Reader,
  entity: string,
  id: number,
  action: string,
  fields: Record<string, string | number | boolean | null> = {},
) {
  await c.tx.auditLog.create({
    data: {
      schoolId: c.schoolId,
      userId: c.userId,
      entity,
      entityId: id,
      action: entity.toLowerCase() + "." + action,
      newData: fields,
    },
  });
}
export function write(
  resource: string,
  fn: (c: Ctx, r: Request) => Promise<unknown>,
  code?: number,
  send?: () => void,
): RequestHandler {
  return async (r, res) => {
    const actor = schoolActor(res),
      schoolId = actor.schoolId,
      userId = actor.id;
    if (!send) base.empty.parse(r.query);
    if (r.body?.schoolId !== undefined) {
      const { schoolId: ignored, ...rest } = r.body;
      r.body = rest;
    }
    const outbox: Ctx["outbox"] = [];
    const rollback: Array<() => Promise<void>> = [],
      commit: Array<() => Promise<void>> = [];
    const data = await prisma
      .$transaction(
        async (tx) => {
          await schoolLock(tx, schoolId);
          const c = {
            actor,
            tx,
            userId,
            schoolId,
            roles: actor.roles,
            permissions: actor.permissions,
            outbox,
            rollback,
            commit,
          };
          await feature(c, resource);
          await requireLiveActor(tx,actor);
          return fn(c, r);
        },
        { isolationLevel: "ReadCommitted", timeout: 30000 },
      )
      .catch(async (err) => {
        await Promise.allSettled(rollback.map((f) => f()));
        throw err;
      });
    await Promise.allSettled(commit.map((f) => f()));
    const invitations = [];
    for (const mail of outbox) {
      let status = "SENT";
      try {
        const href = new URL("/user-email-verify/" + mail.token, process.env.FRONTEND_URL);
        await sendEmail({
          email: mail.email,
          subject: "School account invitation",
          html: '<a href="' + href.href + '">Set password</a>',
        });
      } catch {
        status = "FAILED";
      }
      invitations.push({ userId: mail.userId, status });
      await prisma.$transaction((tx) =>
        audit(tx, userId, schoolId, "invitation." + status, "User", mail.userId),
      );
    }
    if (send) return send();
    res
      .status(code ?? (r.method === "POST" ? 201 : 200))
      .json({ success: true, data, ...(invitations.length ? { invitations } : {}) });
  };
}
