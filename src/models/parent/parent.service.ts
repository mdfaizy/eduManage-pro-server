import * as a from "../people/core.js";
import * as db from "./parent.repository.js";
import * as accounts from "../people/accounts.js";
const input = a.z
  .object({
    name: a.name,
    guardianRelation: a.name.optional(),
    fatherOccupation: a.name.optional(),
    motherOccupation: a.name.optional(),
  })
  .strict();
export async function create(c: a.Ctx, body: unknown) {
  const { name, email, mobile, invite, ...fields } = input
    .extend({ email: a.email.optional(), mobile: a.phone.optional(), invite: a.z.boolean().optional() })
    .parse(body);
  a.invalid(!email && !mobile, "A guardian contact is required");
  const user = await accounts.provision(c, "PARENT", { name, email, mobile, invite: invite ?? !!email });
  const row = await c.tx.parent.create({
    data: {
      ...fields,
      schoolId: c.schoolId,
      userId: user.id,
      guardianName: name,
      guardianPhone: mobile,
    },
  });
  await a.event(c, "Parent", row.id, "create", { userId: user.id });
  return db.one(c, row.id);
}
export async function update(c: a.Ctx, id: number, body: unknown) {
  const { name, ...data } = input.partial().parse(body);
  a.invalid(!name && !Object.keys(data).length);
  const old = await db.one(c, id);
  if (name) await accounts.rename(c, old.userId, name);
  await c.tx.parent.update({
    where: { schoolId: c.schoolId, id },
    data: { ...data, guardianName: name },
  });
  await a.event(c, "Parent", id, "update");
  return db.one(c, id);
}
export async function link(
  c: a.Ctx,
  parentId: number,
  studentId: number,
  remove = false,
  body?: unknown,
) {
  a.allow(c, "parent.linkStudent");
  a.allow(c, "student.read");
  await a.feature(c, "parent");
  await a.feature(c, "student");
  const { schoolId, tx } = c;
  a.requireRow(
    await tx.parent.findFirst({
      where: { schoolId, id: parentId, user: { schoolId, isDeleted: false } },
    }),
  );
  a.requireRow(await tx.student.findFirst({ where: { schoolId, id: studentId, isDeleted: false } }));
  const data = { schoolId, studentId, parentId };

  const input = a.z
    .object({
      relationship: a.name.max(80).optional(),
      isPrimary: a.z.boolean().optional(),
      isEmergency: a.z.boolean().optional(),
      authorized: a.z.boolean().optional(),
    })
    .strict()
    .parse(body ?? {});
  const old = await tx.studentParent.findFirst({ where: data });
  if (remove) a.requireRow(old);
  if (old && !remove && body === undefined) {
    a.conflict(!old.isActive || !old.authorized, "Guardian access must be explicitly reviewed");
    return old;
  }
  const changes = remove
    ? { isActive: false, authorized: false, isPrimary: false, isEmergency: false }
    : {
        ...input,
        isActive: true,
        authorized: input.authorized ?? (old?.isActive ? old.authorized : true),
      };
  const row = old
    ? await tx.studentParent.update({
        where: { studentId_parentId: { studentId, parentId }, schoolId },
        data: changes,
      })
    : await tx.studentParent.create({ data: { ...data, ...changes } });
  const { relationship, isPrimary, isEmergency, isActive, authorized } = row;
  await tx.guardianChange.create({
    data: { ...data, relationship, isPrimary, isEmergency, isActive, authorized, actorId: c.userId },
  });
  await a.event(c, "Parent", parentId, remove ? "unlink" : "link", { studentId });
  return { ...row, linked: isActive };
}
export async function status(c: a.Ctx, id: number, body: unknown) {
  const { isActive } = a.z.object({ isActive: a.z.boolean() }).strict().parse(body);
  const p = await db.one(c, id);
  if (isActive)
    a.conflict(
      !(await c.tx.user.findFirst({
        where: { schoolId: c.schoolId, id: p.userId, emailVerified: true },
      })),
      "Complete invitation first",
    );
  await accounts.status(c, p.userId, isActive);
  return db.one(c, id);
}
export async function invite(c: a.Ctx, id: number, email?: string) {
  await a.feature(c, "parent");
  const p = await db.one(c, id);
  return accounts.retry(c, p.userId, "PARENT", email);
}
