import { start, finish } from "../academic/intervals.js";
import * as a from "../academic/core.js";
import * as db from "./classTeacher.repository.js";

export async function create(c: a.Ctx, body: unknown) {
  const data = db.input.parse(body);
  await a.openYear(c, data.academicYearId);
  await db.check(c, data);
  const { teacherId, ...slot } = data;
  a.conflict(
    await c.tx.classTeacher.findFirst({ where: { ...slot, schoolId: c.schoolId } }),
    "Slot already assigned",
  );
  return a.log(
    c,
    "ClassTeacher",
    "assign",
    await start(c, await c.tx.classTeacher.create({ data: { ...data, schoolId: c.schoolId } })),
  );
}
export async function replace(c: a.Ctx, id: number, body: unknown, remove = false) {
  const where = { schoolId: c.schoolId, id };
  const old = a.requireRow(await c.tx.classTeacher.findFirst({ where }));
  const academicYearId = a.requireRow(old.academicYearId);
  await a.openYear(c, academicYearId);

  const changedAt = await finish(c, old);
  if (remove)
    return a.log(
      c,
      "ClassTeacher",
      "remove",
      { id, removed: true },
      await c.tx.classTeacher.delete({ where }),
    );
  const { teacherId } = a.z.object({ teacherId: a.id }).strict().parse(body);
  a.conflict(old.teacherId === teacherId, "Already assigned");
  await db.check(c, { ...old, academicYearId, teacherId });
  return a.log(
    c,
    "ClassTeacher",
    "replace",
    await start(c, await c.tx.classTeacher.update({ where, data: { teacherId } }), changedAt),
    old,
  );
}
