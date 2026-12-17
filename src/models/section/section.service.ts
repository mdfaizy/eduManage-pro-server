import * as a from "../academic/core.js";
import * as db from "./section.repository.js";

export const input = a.named.extend({
  displayOrder: a.z.number().int().min(0).max(2147483647).nullable().optional(),
  classId: a.id,
  capacity: a.id.nullable().optional(),
});
export async function create(c: a.Ctx, body: unknown) {
  const data = input.parse(body);
  const parent = await db.parent(c, data.classId);
  a.invalid(parent.maxStudents && data.capacity && data.capacity > parent.maxStudents);
  return a.log(
    c,
    "Section",
    "create",
    await c.tx.section.create({ data: { ...data, schoolId: c.schoolId } }),
  );
}
export async function change(c: a.Ctx, id: number, body: unknown, action = "update") {
  const old = await db.one(c, id);
  a.conflict(old.archivedAt, "Archived section");
  const data = input
    .omit({ classId: true })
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

  const parent = await db.parent(c, old.classId);
  a.invalid(parent.maxStudents && data.capacity && data.capacity > parent.maxStudents);
  if (data.capacity != null) {
    const n = await c.tx.studentAcademicRecord.count({
      where: { schoolId: c.schoolId, sectionId: id, isCurrent: true },
    });
    a.conflict(data.capacity < n, "Capacity below enrollment");
  }
  return a.log(
    c,
    "Section",
    action,
    await c.tx.section.update({
      where: { id, schoolId: c.schoolId },
      data: { ...data, archivedAt: action === "archive" ? new Date() : undefined },
    }),
    old,
  );
}
