import * as a from "./core.js";
import { target } from "../user/user.service.js";
import type { EmploymentStatus } from "../../generated/prisma/index.js";
type Kind = "teacher" | "staff";
type Employee = {
  id: number;
  userId: number;
  employmentType: string | null;
  designationId: number | null;
  status: EmploymentStatus;
  joiningDate: Date | null;
};
const owner = (kind: Kind, id: number) => (kind === "teacher" ? { teacherId: id } : { staffId: id });
export async function available(c: a.Reader, id: number) {
  const row = a.requireRow(await c.tx.designation.findFirst({ where: { schoolId: c.schoolId, id } }));
  a.conflict(!row.isActive || row.archivedAt, "Designation inactive");
  return row;
}
export async function start(c: a.Ctx, kind: Kind, row: Employee, at: Date) {
  const { schoolId, tx } = c;
  a.invalid(at > new Date(), "Future employment start");
  const scope = { schoolId, ...owner(kind, row.id) };
  const prior = await tx.employmentPeriod.findFirst({ where: scope, orderBy: { startedAt: "desc" } });
  a.conflict(prior && (!prior.endedAt || prior.endedAt > at), "Employment periods overlap");
  const designationName = row.designationId ? (await available(c, row.designationId)).name : null;
  return tx.employmentPeriod.create({
    data: {
      ...scope,
      actorId: c.userId,
      startedAt: at,
      status: row.status,
      designationId: row.designationId,
      designationName,
      employmentType: row.employmentType,
    },
  });
}
export async function change(c: a.Ctx, kind: Kind, old: Employee, next: Employee, reason?: string) {
  const { schoolId, tx } = c;
  const current = a.requireRow(
    await tx.employmentPeriod.findFirst({ where: { schoolId, ...owner(kind, old.id), endedAt: null } }),
  );
  const now = new Date();
  a.conflict(
    current.status !== old.status || current.startedAt >= now,
    "Conflicting employment interval",
  );
  await tx.employmentPeriod.update({
    where: { schoolId, id: current.id },
    data: { endedAt: now, endStatus: next.status, endedById: c.userId, reason },
  });
  if (next.status === "ACTIVE" || next.status === "ON_LEAVE") {
    if (old.designationId === next.designationId) {
      await tx.employmentPeriod.create({
        data: {
          schoolId,
          ...owner(kind, next.id),
          actorId: c.userId,
          startedAt: now,
          status: next.status,
          designationId: next.designationId,
          designationName: current.designationName,
          employmentType: next.employmentType,
        },
      });
    } else await start(c, kind, next, now);
  }
  return now;
}
export function history(c: a.Reader, kind: Kind, id: number, query: unknown) {
  const q = a.paging.parse(query);
  return c.tx.employmentPeriod.findMany({
    where: { schoolId: c.schoolId, ...owner(kind, id) },
    orderBy: { id: "desc" },
    ...a.page(q),
  });
}
export async function suspend(c: a.Ctx, employee: Employee, body: unknown) {
  const { suspended } = a.z.object({ suspended: a.z.boolean() }).strict().parse(body);
  a.allow(c, "user.status");
  const { tx, schoolId } = c,
    id = employee.userId;
  await target(tx, c.actor, id);
  a.conflict(!suspended && employee.status !== "ACTIVE", "Employee ineligible");
  const saved = await tx.user.update({
    where: { id, schoolId },
    data: { suspendedAt: suspended ? new Date() : null },
    select: { id: true, suspendedAt: true, isActive: true },
  });
  if (suspended)
    await tx.token.updateMany({ where: { userId: id, isRevoked: false }, data: { isRevoked: true } });
  await a.event(c, "User", id, suspended ? "suspend" : "resume");
  return saved;
}
