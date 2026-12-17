import * as a from "../academic/core.js";

import { assignment, verify } from "../classTeacher/classTeacher.repository.js";
export const input = assignment.extend({ subjectId: a.id });
export async function check(c: a.Ctx, row: a.z.infer<typeof input>) {
  await verify(c, row);
  a.requireRow(
    await c.tx.subjectOffering.findFirst({
      where: {
        schoolId: c.schoolId,
        classId: row.classId,
        subjectId: row.subjectId,
        academicYearId: row.academicYearId,
        subject: { isActive: true },
      },
    }),
  );
}
export function rows(c: a.Ctx, query: unknown, id?: number) {
  const { teacherId, academicYearId, classId, sectionId, subjectId, ...q } = a.paging
    .extend({
      teacherId: a.param.optional(),
      academicYearId: a.param.optional(),
      classId: a.param.optional(),
      sectionId: a.param.optional(),
      subjectId: a.param.optional(),
    })
    .parse(query);
  return c.tx.teacherSubject.findMany({
    where: {
      schoolId: c.schoolId,
      teacherId: id ?? teacherId,
      academicYearId,
      classId,
      sectionId,
      subjectId,
      teacher: a.teacher(c) ? { ...a.employed(c.schoolId), userId: c.userId } : undefined,
    },
    include: {
      class: { select: { name: true } },
      section: { select: { name: true } },
      teacher: { select: { user: { select: { name: true } } } },
      subject: { select: { name: true } },
    },
    orderBy: { id: q.direction },
    ...a.page(q),
  });
}
