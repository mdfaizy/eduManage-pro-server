import * as a from "../academic/core.js";
import * as db from "./class.repository.js";

import { reserve } from "../plan/entitlements.js";
export const input = a.named.extend({
  displayOrder: a.z.number().int().min(0).max(2147483647).nullable().optional(),
  maxStudents: a.id.nullable().optional(),
});
export async function create(c: a.Ctx, body: unknown) {
  const data = input.parse(body);
  await reserve(c.tx, c.schoolId, "class");
  return a.log(
    c,
    "Class",
    "create",
    await c.tx.class.create({ data: { ...data, schoolId: c.schoolId } }),
  );
}
export async function change(c: a.Ctx, id: number, body: unknown, action = "update") {
  const old = await db.one(c, id);

  const data = input
    .partial()
    .parse(
      action === "archive"
        ? { isActive: false }
        : action === "toggle"
          ? { isActive: !old.isActive }
          : body,
    );
  a.invalid(!Object.keys(data).length);
  if (action === "archive" || (data.name && data.name !== old.name) || data.isActive === false)
    a.conflict(await db.used(c, id));

  if (data.maxStudents != null) {
    const n = await c.tx.studentAcademicRecord.count({
      where: { schoolId: c.schoolId, classId: id, isCurrent: true },
    });
    a.conflict(data.maxStudents < n, "Capacity below enrollment");
    a.conflict(
      await c.tx.section.findFirst({
        where: { schoolId: c.schoolId, classId: id, isActive: true, capacity: { gt: data.maxStudents } },
      }),
      "Section exceeds capacity",
    );
  }
  return a.log(
    c,
    "Class",
    action,
    await c.tx.class.update({
      where: { id, schoolId: c.schoolId },
      data: {
        ...data,
        isDeleted: action === "archive",
        archivedAt: action === "archive" ? new Date() : undefined,
      },
    }),
    old,
  );
}
