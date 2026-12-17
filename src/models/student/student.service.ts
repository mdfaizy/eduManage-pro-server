import * as a from "../people/core.js";
import * as db from "./student.repository.js";

import * as accounts from "../people/accounts.js";
import { link } from "../parent/parent.service.js";
import { randomUUID } from "node:crypto";
import { reserve } from "../plan/entitlements.js";
const input = a.z
  .object({
    name: a.name,
    dob: a.dob.optional(),
    gender: a.gender.optional(),
    phoneNumber: a.phone.optional(),
    address: a.name.optional(),
    email: a.email.optional(),
  })
  .strict();
export async function create(c: a.Ctx, body: unknown) {
  const { parentIds, invite, studentCode, ...values } = input
    .extend({
      parentIds: a.z.array(a.id).max(10).optional(),
      invite: a.z.boolean().optional(),
      studentCode: a.name.optional(),
    })
    .parse(body);
  await a.feature(c, "student");
  const student = await new db.StudentRepository().create(c.tx, {
    schoolId: c.schoolId,
    ...values,
    studentCode: studentCode ?? "STU-" + randomUUID(),
  });
  await a.event(c, "Student", student.id, "create");
  for (const parentId of new Set(parentIds)) await link(c, parentId, student.id);
  if (invite) await login(c, { studentId: student.id, email: values.email });
  return {
    id: student.id,
    studentCode: student.studentCode,
    name: student.name,
    isActive: student.isActive,
  };
}
export async function login(c: a.Ctx, body: unknown) {
  a.allow(c, "student.invite");
  const { studentId, email } = a.z.object({ studentId: a.id, email: a.email }).strict().parse(body);
  const where = { schoolId: c.schoolId, id: studentId, isDeleted: false, isActive: true };
  const row = a.requireRow(await c.tx.student.findFirst({ where }));
  a.conflict(row.email && row.email !== email, "Profile email mismatch");
  if (row.userId) return accounts.retry(c, row.userId, "STUDENT", email);
  const user = await accounts.provision(c, "STUDENT", { name: row.name, email, invite: true });
  await c.tx.student.update({ where, data: { userId: user.id, email } });
  await a.event(c, "Student", studentId, "invite", { userId: user.id });
  return { userId: user.id, issued: true };
}
export async function update(c: a.Ctx, id: number, body: unknown) {
  const data = input.partial().parse(body);
  a.invalid(!Object.keys(data).length);
  const where = { id, schoolId: c.schoolId, isDeleted: false };
  const old = a.requireRow(await c.tx.student.findFirst({ where }));
  if (old.userId) {
    a.conflict(data.email && old.email !== data.email, "Use verified identity management");
    if (data.name) await accounts.rename(c, old.userId, data.name);
  }
  await c.tx.student.update({ where, data });
  await a.event(c, "Student", id, "update");
  return db.one(c, id);
}
export async function status(c: a.Ctx, id: number, body: unknown, archive = false) {
  const { isActive } = a.z
    .object({ isActive: a.z.boolean() })
    .strict()
    .parse(archive ? { isActive: false } : body);
  const { schoolId, tx } = c;
  const old = a.requireRow(
    await tx.student.findFirst({ where: { id, schoolId }, include: { _count: true } }),
  );
  if (archive) a.conflict(Object.values(old._count).some(Boolean), "Student has linked records");
  if (old.isDeleted) {
    a.conflict(!isActive);
    await reserve(tx, schoolId, "student");
  }
  if (old.userId) await accounts.status(c, old.userId, isActive);
  const row = await tx.student.update({
    where: { id, schoolId },
    data: { isDeleted: archive, isActive },
    select: db.fields,
  });
  await a.event(c, "Student", id, archive ? "archive" : "status", { isActive });
  return row;
}
