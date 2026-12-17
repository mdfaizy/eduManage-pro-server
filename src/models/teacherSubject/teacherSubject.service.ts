import { start, finish } from "../academic/intervals.js";
import * as a from "../academic/core.js";
import * as db from "./teacherSubject.repository.js";

export async function create(c: a.Ctx, body: unknown) {
  const data = db.input.parse(body);
  await a.draft(c, data.academicYearId);
  await db.check(c, data);
  const { teacherId, ...slot } = data;
  a.conflict(
    await c.tx.teacherSubject.findFirst({ where: { ...slot, schoolId: c.schoolId } }),
    "Slot already assigned",
  );
  return a.log(
    c,
    "TeacherSubject",
    "assign",
    await start(c, await c.tx.teacherSubject.create({ data: { ...data, schoolId: c.schoolId } })),
  );
}
export async function replace(c: a.Ctx, id: number, body: unknown, remove = false) {
  const where = { schoolId: c.schoolId, id };
  const old = a.requireRow(await c.tx.teacherSubject.findFirst({ where }));
  const academicYearId = a.requireRow(old.academicYearId);
  await a.draft(c, academicYearId);
  const { classId, sectionId, subjectId, teacherId: previous } = old;
  a.conflict(
    await c.tx.timetable.findFirst({
      where: {
        schoolId: c.schoolId,
        academicYearId,
        classId,
        sectionId,
        subjectId,
        teacherId: previous,
      },
    }),
  );
  const changedAt = await finish(c, old);
  if (remove)
    return a.log(
      c,
      "TeacherSubject",
      "remove",
      { id, removed: true },
      await c.tx.teacherSubject.delete({ where }),
    );
  const { teacherId } = a.z.object({ teacherId: a.id }).strict().parse(body);
  a.conflict(old.teacherId === teacherId, "Already assigned");
  await db.check(c, { ...old, academicYearId, teacherId });
  return a.log(
    c,
    "TeacherSubject",
    "replace",
    await start(c, await c.tx.teacherSubject.update({ where, data: { teacherId } }), changedAt),
    old,
  );
}
