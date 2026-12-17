import * as a from "../people/core.js";
import * as db from "./staff.repository.js";

import * as accounts from "../people/accounts.js";
import { randomUUID } from "node:crypto";
import { reserve } from "../plan/entitlements.js";
import * as employment from "../people/employment.js";
const repo = new db.StaffRepository();
export async function create(c: a.Ctx, body: unknown) {
  const { userId, name, email, mobile, phone, invite, employeeCode, ...profile } = db.input.parse(body);
  if (profile.designationId) await employment.available(c, profile.designationId);
  const code = employeeCode ?? "STF-" + randomUUID();
  const schoolId = c.schoolId;
  a.conflict(
    (await c.tx.teacher.findFirst({ where: { schoolId, teacherCode: code } })) ||
      (await c.tx.staff.findFirst({ where: { schoolId, employeeCode: code } })),
    "Employee code in use",
  );
  a.invalid(phone && mobile && phone !== mobile);
  const user = await accounts.provision(c, "STAFF", {
    userId,
    name,
    email,
    mobile: mobile ?? phone,
    invite: invite ?? !!email,
  });
  const row = await repo.insert(c.tx, { ...profile, schoolId, userId: user.id, employeeCode: code });
  await employment.start(c, "staff", row, row.joiningDate ?? new Date());
  await a.event(c, "Staff", row.id, "create", { userId: user.id });
  return db.one(c, row.id);
}
export async function update(c: a.Ctx, id: number, body: unknown) {
  const { name, ...data } = db.profile.partial().parse(body);
  a.invalid(!name && !Object.keys(data).length);
  const old = await db.one(c, id);
  a.conflict(["RESIGNED", "TERMINATED"].includes(old.status), "Final employment record");
  a.invalid(data.joiningDate !== undefined, "Joining date is historical");
  if (data.designationId) await employment.available(c, data.designationId);
  if (
    (data.designationId !== undefined && old.designationId !== data.designationId) ||
    (data.employmentType !== undefined && data.employmentType !== old.employmentType)
  )
    await employment.change(c, "staff", old, { ...old, ...data });
  if (name) await accounts.rename(c, old.userId, name);
  await c.tx.staff.update({ where: { id, schoolId: c.schoolId }, data });
  await a.event(c, "Staff", id, "update", { designationId: data.designationId ?? old.designationId });
  return db.one(c, id);
}
export async function status(c: a.Ctx, id: number, body: unknown) {
  const { status, reason } = a.z
    .object({ status: db.status, reason: a.name.optional() })
    .strict()
    .parse(body);
  const old = await db.one(c, id, true);
  const { tx, schoolId } = c;
  a.conflict(status === old.status && !old.deletedAt, "Status unchanged");
  const ended = status === "TERMINATED" || status === "RESIGNED";
  a.invalid(status !== "ACTIVE" && !reason, "Reason required");
  a.conflict(["RESIGNED", "TERMINATED"].includes(old.status), "Final employment record");
  a.invalid(ended && old.joiningDate && old.joiningDate > new Date(), "Invalid employment dates");
  if (old.deletedAt) {
    a.conflict(status !== "ACTIVE");
    await reserve(tx, schoolId, "staff");
  }

  const at = old.deletedAt
    ? (await employment.start(c, "staff", { ...old, status }, new Date())).startedAt
    : await employment.change(c, "staff", old, { ...old, status }, reason);
  await accounts.status(c, old.userId, status === "ACTIVE");
  await tx.staff.update({
    where: { schoolId, id },
    data: {
      status,
      deletedAt: null,
      leavingDate: ended ? at : undefined,
      leavingReason: ended ? reason : undefined,
    },
  });
  await a.event(c, "Staff", id, "status", { from: old.status, to: status });
  return db.one(c, id);
}
export async function invite(c: a.Ctx, id: number, body: unknown) {
  const row = await db.one(c, id);
  a.conflict(row.status !== "ACTIVE");
  const { email } = a.z
    .object({ email: a.email.optional() })
    .strict()
    .parse(body ?? {});
  return accounts.retry(c, row.userId, "STAFF", email);
}

export async function rejoin(c: a.Ctx, id: number, body: unknown) {
  a.allow(c, "staff.status");
  const { joiningDate, designationId, employmentType } = a.z
    .object({
      joiningDate: a.date.optional(),
      designationId: a.id.optional(),
      employmentType: a.name.optional(),
    })
    .strict()
    .parse(body ?? {});
  const old = await db.one(c, id, true);
  a.conflict(
    !["RESIGNED", "TERMINATED"].includes(old.status) || !old.leavingDate,
    "Employment is not ended",
  );
  if (old.deletedAt) await reserve(c.tx, c.schoolId, "staff");
  const at = joiningDate ?? new Date();
  a.invalid(!old.leavingDate || at < old.leavingDate || at > new Date(), "Invalid rejoining date");
  const row = await c.tx.staff.update({
    where: { id, schoolId: c.schoolId },
    data: {
      status: "ACTIVE",
      joiningDate: at,
      designationId,
      employmentType,
      deletedAt: null,
      leavingDate: null,
      leavingReason: null,
    },
  });
  await employment.start(c, "staff", row, at);
  await accounts.status(c, row.userId, true);
  await a.event(c, "staff", id, "rejoin");
  return db.one(c, id);
}
