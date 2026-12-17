import * as a from "../academic/core.js";

export const where = (schoolId: number, id?: number) => ({ schoolId, id });
export function visible(c: a.Ctx) {
  if (a.teacher(c))
    return {
      isActive: true,
      teacherSubjects: {
        some: {
          schoolId: c.schoolId,
          yearRecord: { isActive: true },
          teacher: { ...a.employed(c.schoolId), userId: c.userId },
        },
      },
    };
  if (a.family(c))
    return {
      isActive: true,
      syllabi: {
        some: {
          schoolId: c.schoolId,
          editions: {
            some: { schoolId: c.schoolId, status: "PUBLISHED" as const, year: { isActive: true } },
          },
          isDeleted: false,
          class: {
            isActive: true,
            isDeleted: false,
            academicRecords: {
              some: {
                schoolId: c.schoolId,
                isCurrent: true,
                status: "ACTIVE" as const,
                academicYear: { isActive: true },
                student: a.student(c),
              },
            },
          },
        },
      },
    };
  return {};
}
export async function one(c: a.Ctx, id: number) {
  return a.requireRow(
    await c.tx.subject.findFirst({ where: { ...where(c.schoolId, id), ...visible(c) } }),
  );
}
export async function used(c: a.Ctx, id: number) {
  const record = a.requireRow(
    await c.tx.subject.findFirst({ where: where(c.schoolId, id), select: { _count: true } }),
  );
  return a.occupied(record._count);
}

export function marks(data: { maxMarks?: number | null; passMarks?: number | null }) {
  a.invalid(
    data.passMarks != null && (data.maxMarks == null || data.passMarks > data.maxMarks),
    "Invalid marks",
  );
}
