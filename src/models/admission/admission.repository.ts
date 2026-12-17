import * as a from "../people/core.js";

export const fields = {
  id: true,
  studentName: true,
  applicationRef: true,
  documentsVerified: true,
  classId: true,
  sectionId: true,
  academicYearId: true,
  admissionNo: true,
  studentId: true,
  status: true,
  approvedAt: true,
  admissionDate: true,
  admissionType: true,
  rollNumber: true,
};
export async function one(c: a.Reader, id: number) {
  return a.requireRow(
    await c.tx.admission.findFirst({
      where: { id, schoolId: c.schoolId },
      select: {
        ...fields,
        dob: true,
        gender: true,
        address: true,
        email: true,
        phoneNumber: true,
        previousSchool: true,
        previousClass: true,
        previousBoard: true,
        previousPercentage: true,
        guardianName: true,
        guardianRelation: true,
        guardianPhone: true,
        guardianEmail: true,
        fatherName: true,
        fatherPhone: true,
        fatherEmail: true,
        motherName: true,
        motherPhone: true,
        motherEmail: true,
      },
    }),
  );
}
export function list(c: a.Reader, query: unknown) {
  const q = a.directory
    .extend({
      academicYearId: a.param.optional(),
      classId: a.param.optional(),
      studentId: a.param.optional(),
      status: a.z
        .enum([
          "DRAFT",
          "UNDER_REVIEW",
          "WAITLISTED",
          "REJECTED",
          "PENDING",
          "APPROVED",
          "CANCELLED",
          "ACTIVE",
          "TRANSFERRED",
          "COMPLETED",
        ])
        .optional(),
    })
    .parse(query);
  return c.tx.admission.findMany({
    where: {
      schoolId: c.schoolId,
      studentName: { contains: q.search },
      status: q.status,
      studentId: q.studentId,
      classId: q.classId,
      academicYearId: q.academicYearId,
    },
    select: fields,
    orderBy: { id: q.direction },
    ...a.page(q),
  });
}
