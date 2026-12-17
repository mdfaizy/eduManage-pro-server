import * as a from "../academic/core.js";
import type { Prisma } from "../../generated/prisma/index.js";
export async function yearId(c: a.Ctx, id?: number) {
  return a.requireRow(
    await c.tx.academicYear.findFirst({
      where: { schoolId: c.schoolId, ...(id ? { id } : { isActive: true }) },
      select: { id: true },
    }),
  ).id;
}
export async function visibility(c: a.Ctx, academicYearId: number): Promise<Prisma.SyllabusWhereInput> {
  const { schoolId, userId, tx } = c;
  const published = { subject: { schoolId, isActive: true } };
  if (a.family(c))
    return {
      ...published,
      class: {
        schoolId,
        isActive: true,
        isDeleted: false,
        academicRecords: {
          some: {
            schoolId,
            academicYearId,
            isCurrent: true,
            status: "ACTIVE",
            academicYear: { isActive: true },
            student: a.student(c),
          },
        },
      },
    };
  if (a.teacher(c)) {
    const assignments = await tx.teacherSubject.findMany({
      where: {
        schoolId,
        academicYearId,
        teacher: { ...a.employed(schoolId), userId },
        yearRecord: { isActive: true },
      },
      select: { classId: true, subjectId: true },
    });
    return { ...published, OR: assignments };
  }
  return {};
}
export async function rows(c: a.Ctx, query: unknown, id?: number, history = false) {
  const {
    classId,
    gradeId,
    subjectId,
    academicYearId: requested,
    ...q
  } = a.paging
    .extend({
      classId: a.param.optional(),
      gradeId: a.param.optional(),
      subjectId: a.param.optional(),
      academicYearId: a.param.optional(),
    })
    .parse(query);
  const academicYearId = await yearId(c, requested),
    schoolId = c.schoolId;
  const restricted = a.family(c) || a.teacher(c);
  const results = await c.tx.syllabusEdition.findMany({
    where: {
      schoolId,
      academicYearId,
      status: restricted ? "PUBLISHED" : history ? undefined : { not: "ARCHIVED" },
      syllabus: {
        id,
        schoolId,
        isDeleted: false,
        classId,
        gradeId,
        subjectId,
        ...(await visibility(c, academicYearId)),
      },
    },
    include: { syllabus: { include: { subject: { select: { name: true, code: true } } } } },
    orderBy: { id: history ? "desc" : q.direction },
    ...a.page(q),
  });
  return results.map(({ syllabus, id: editionId, ...edition }) => ({
    ...syllabus,
    ...edition,
    editionId,
    isActive: edition.status === "PUBLISHED",
  }));
}
export async function offering(
  c: a.Ctx,
  data: { academicYearId: number; classId: number; subjectId: number; optional?: boolean },
  implicit = false,
) {
  await a.openYear(c, data.academicYearId);
  await target(c, data);
  const { optional, ...key } = data;
  const old = await c.tx.subjectOffering.findFirst({ where: { schoolId: c.schoolId, ...key } });
  if (old && implicit) return old;
  a.conflict(old, "Already offered");
  return a.log(
    c,
    "SubjectOffering",
    "create",
    await c.tx.subjectOffering.create({ data: { ...data, schoolId: c.schoolId } }),
  );
}
export async function target(
  c: a.Ctx,
  row: { classId?: number | null; gradeId?: number | null; subjectId: number },
) {
  const { classId, gradeId, subjectId } = row,
    { schoolId, tx } = c;
  a.invalid(!classId && !gradeId);
  a.requireRow(await tx.subject.findFirst({ where: { schoolId, id: subjectId, isActive: true } }));
  if (classId)
    a.requireRow(
      await tx.class.findFirst({ where: { schoolId, id: classId, isActive: true, isDeleted: false } }),
    );
  if (gradeId)
    a.requireRow(
      await tx.grade.findFirst({ where: { schoolId, id: gradeId, isActive: true, isDeleted: false } }),
    );
}
