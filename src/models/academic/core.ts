import {requireLiveActor} from "../auth/auth.repository.js";
import { z } from "zod";
import type { Request, RequestHandler } from "express";
import prisma, { type SchoolTx } from "../../config/prisma.js";
import { schoolActor } from "../../middlewares/permission.middleware.js";
import { ApiError } from "../../middlewares/error.middleware.js";
import { schoolLock } from "../school/school.repository.js";
import { current, enabled } from "../plan/entitlements.js";
export { z };
export type Ctx = {
  tx: SchoolTx;
  schoolId: number;
  userId: number;
  roles: string[];
  permissions: string[];
};
type Handler = (c: Ctx, r: Request) => Promise<unknown>;
export const id = z.number().int().positive().max(2147483647);
export const param = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(id);
export const name = z.string().trim().min(1).max(160);
export const named = z
  .object({
    name,
    description: z.string().trim().max(190).nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .strict();
export const empty = z.object({}).strict();
export const paging = z
  .object({
    page: param.pipe(z.number().max(10000)).default(1),
    limit: param.pipe(z.number().max(100)).default(50),
    direction: z.enum(["asc", "desc"]).default("asc"),
  })
  .strict();
export const search = paging.extend({
  search: name.optional(),
  active: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  sort: z.enum(["name", "id"]).default("name"),
});
export function page(q: z.infer<typeof paging>) {
  return { take: q.limit, skip: (q.page - 1) * q.limit };
}
export function list(q: z.infer<typeof search>) {
  return {
    ...page(q),
    where: { name: q.search ? { contains: q.search } : undefined, isActive: q.active },
    orderBy: q.sort === "name" ? { name: q.direction } : { id: q.direction },
  };
}
export const key = (r: Request) => param.parse(r.params.id);
export function requireRow<T>(row: T | null | undefined): T {
  if (!row) throw new ApiError(404, "Academic record not found");
  return row;
}
export function conflict(test: unknown, message = "Record is in use") {
  if (test) throw new ApiError(409, message);
}
export function invalid(test: unknown, message = "Invalid academic input") {
  if (test) throw new ApiError(400, message);
}
export function allow(c: Ctx, key: string) {
  if (!c.permissions.includes(key)) throw new ApiError(403, "Permission denied");
}
export const family = (c: Ctx) => c.roles.some((x) => ["STUDENT", "PARENT"].includes(x));
export const teacher = (c: Ctx) => !family(c) && c.roles.includes("TEACHER");
export const student = (c: Ctx) => ({
  schoolId: c.schoolId,
  isDeleted: false,
  OR: [
    ...(c.roles.includes("STUDENT") ? [{ userId: c.userId }] : []),
    ...(c.roles.includes("PARENT")
      ? [{ parents: { some: { isActive:true,authorized:true,parent: { schoolId: c.schoolId, userId: c.userId } } } }]
      : []),
  ],
});
export const employed = (schoolId: number) => ({
  schoolId,
  status: "ACTIVE" as const,
  deletedAt: null,
  user: { schoolId, isActive: true, isDeleted: false, suspendedAt:null },
});
export const read =
  (fn: Handler, raw = false): RequestHandler =>
  async (r, res) => {
    const a = schoolActor(res);
    const data = await prisma.$transaction(
      (tx) =>
        fn({ tx, userId: a.id, schoolId: a.schoolId, roles: a.roles, permissions: a.permissions }, r),
      { isolationLevel: "RepeatableRead" },
    );
    res.json(raw ? data : { success: true, data });
  };
export const write =
  (resource: string, fn: Handler): RequestHandler =>
  async (r, res) => {
    const a = schoolActor(res),
      schoolId = a.schoolId;
    empty.parse(r.query);
    if (r.body?.schoolId !== undefined) {
      const { schoolId: ignored, ...rest } = r.body;
      r.body = rest;
    }
    const data = await prisma.$transaction(
      async (tx) => {
        await schoolLock(tx, schoolId);
        await requireLiveActor(tx,a);
        const { plan } = await current(schoolId, tx);
        if (!enabled(plan.features, resource)) throw new ApiError(403, "Feature unavailable");
        return fn({ tx, schoolId, userId: a.id, roles: a.roles, permissions: a.permissions }, r);
      },
      { isolationLevel: "ReadCommitted", timeout: 15000 },
    );
    res.status(r.method === "POST" ? 201 : 200).json({ success: true, data });
  };
function snapshot(value: object | undefined) {
  if (!value) return undefined;
  return JSON.parse(
    JSON.stringify(value, (key, v) =>
      ["description", "chapters", "_count"].includes(key) ? undefined : v,
    ),
  );
}
export async function log<T extends { id: number }>(
  c: Ctx,
  entity: string,
  action: string,
  row: T,
  before?: object,
) {
  await c.tx.auditLog.create({
    data: {
      schoolId: c.schoolId,
      userId: c.userId,
      entity,
      entityId: row.id,
      action: "academic." + action,
      oldData: snapshot(before),
      newData: snapshot(row),
    },
  });
  return row;
}
export function history(c: Ctx, entity: string, r: Request) {
  const q = paging.extend({ entityId: param.optional() }).parse(r.query);
  return c.tx.auditLog.findMany({
    where: { schoolId: c.schoolId, entity, entityId: q.entityId, action: { startsWith: "academic." } },
    orderBy: { id: "desc" },
    ...page(q),
    select: {
      userId: true,
      entityId: true,
      action: true,
      createdAt: true,
      oldData: true,
      newData: true,
    },
  });
}
export async function openYear(c: Ctx, id: number, transition = false) {
  const year = requireRow(await c.tx.academicYear.findFirst({ where: { schoolId: c.schoolId, id } }));
  conflict(
    !year.lifecycle || year.lifecycle === "CLOSED" || year.lifecycle === "ARCHIVED",
    "Year closed or pending reconciliation",
  );
  conflict(!transition && year.lifecycle === "ACTIVE" && !year.isActive, "Inactive historical year");
  return year;
}
export async function draft(c: Ctx, id: number) {
  const year = await openYear(c, id);
  conflict(year.timetableState !== "DRAFT", "Timetable is locked");
  return year;
}
export function occupied(counts: Record<string, number>) {
  return Object.values(counts).some((n) => n > 0);
}
