import * as a from "../academic/core.js";

export const assignment = a.z
  .object({ classId: a.id, sectionId: a.id, teacherId: a.id, academicYearId: a.id })
  .strict();
export const input = assignment;
export async function verify(c: a.Ctx, row: a.z.infer<typeof input>) {
  const { tx, schoolId } = c;
  a.requireRow(await tx.teacher.findFirst({ where: { ...a.employed(schoolId), id: row.teacherId } }));
  a.requireRow(
    await tx.section.findFirst({
      where: {
        schoolId,
        id: row.sectionId,
        classId: row.classId,
        isActive: true,
        class: { isActive: true, isDeleted: false },
      },
    }),
  );
}
export const check = verify;
export function rows(c: a.Ctx, query: unknown, id?: number) {
  const { teacherId, academicYearId, classId, sectionId, ...q } = a.paging
    .extend({
      teacherId: a.param.optional(),
      academicYearId: a.param.optional(),
      classId: a.param.optional(),
      sectionId: a.param.optional(),
    })
    .parse(query);
  return c.tx.classTeacher.findMany({
    where: {
      schoolId: c.schoolId,
      teacherId: id ?? teacherId,
      academicYearId,
      classId,
      sectionId,
      teacher: a.teacher(c) ? { ...a.employed(c.schoolId), userId: c.userId } : undefined,
    },
    include: {
      class: { select: { name: true } },
      section: { select: { name: true } },
      teacher: { select: { user: { select: { name: true } } } },
    },
    orderBy: { id: q.direction },
    ...a.page(q),
  });
}
