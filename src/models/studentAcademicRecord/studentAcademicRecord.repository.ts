import * as a from "../people/core.js";

import { visible } from "../student/student.repository.js";
export const filters = a.paging.extend({
  studentId: a.param.optional(),
  classId: a.param.optional(),
  sectionId: a.param.optional(),
  academicYearId: a.param.optional(),
});
export async function rows(c: a.Reader, query: unknown, id?: number, current = false) {
  const { studentId, classId, sectionId, academicYearId, ...q } = filters.parse(query);
  const { schoolId, tx } = c;
  const teacher = a.teacher(c);
  const duty = {
    schoolId,
    teacher: { ...a.employed(schoolId), userId: c.userId },
    yearRecord: { isActive: true },
  };
  const label = { select: { id: true, name: true } };
  return tx.studentAcademicRecord.findMany({
    where: {
      schoolId,
      studentId: id ?? studentId,
      classId,
      sectionId,
      academicYearId,
      isCurrent: current || teacher ? true : undefined,
      student: { schoolId, isDeleted: false, ...visible(c) },
      ...(teacher
        ? {
            academicYear: { isActive: true },
            section: { OR: [{ classTeachers: { some: duty } }, { teacherSubjects: { some: duty } }] },
          }
        : {}),
    },
    select: {
      id: true,
      studentId: true,
      academicYearId: true,
      classId: true,
      sectionId: true,
      placements: { where: { endedAt: null }, select: { id: true, startedAt: true } },
      closedAt: true,
      student: label,
      class: label,
      section: label,
      academicYear: label,
      rollNumber: true,
      admissionNo: true,
      isCurrent: true,
      status: true,
      createdAt: true,
    },
    orderBy: { id: q.direction },
    ...a.page(q),
  });
}
export async function offerings(c: a.Reader, id: number, query: unknown) {
  const { at, placementId } = a.z
    .object({ at: effective, placementId: a.param.optional() })
    .strict()
    .parse(query);
  await a.feature(c, "syllabus");
  const record = a.requireRow(
    await c.tx.studentAcademicRecord.findFirst({
      where: {
        schoolId: c.schoolId,
        id,
        student: { ...visible(c), schoolId: c.schoolId, isDeleted: false },
      },
    }),
  );
  const placement =
    at || placementId
      ? a.requireRow(
          await c.tx.enrollmentPlacement.findFirst({
            where: { recordId: id, schoolId: c.schoolId, id: placementId, ...during(at) },
          }),
        )
      : null;
  return c.tx.subjectOffering.findMany({
    where: {
      schoolId: c.schoolId,
      academicYearId: record.academicYearId,
      classId: placement?.classId ?? record.classId,
      optional: false,
    },
    select: { id: true, subjectId: true, subject: { select: { name: true, code: true } } },
  });
}
import { effective } from "../people/placements.js";
function during(at?: Date) {
  return at ? { startedAt: { lte: at }, OR: [{ endedAt: null }, { endedAt: { gt: at } }] } : {};
}
export function placements(c: a.Reader, recordId: number, query: unknown) {
  const { at, ...q } = a.paging.extend({ at: effective }).parse(query);
  return c.tx.enrollmentPlacement.findMany({
    where: {
      schoolId: c.schoolId,
      recordId,
      ...during(at),
      record: { student: { ...visible(c), schoolId: c.schoolId, isDeleted: false } },
    },
    select: {
      id: true,
      recordId: true,
      academicYearId: true,
      classId: true,
      sectionId: true,
      rollNumber: true,
      startedAt: true,
      endedAt: true,
      ...(a.family(c) ? {} : { actorId: true, endedById: true, reason: true }),
    },
    orderBy: { startedAt: q.direction },
    ...a.page(q),
  });
}
