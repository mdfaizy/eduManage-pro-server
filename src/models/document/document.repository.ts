import * as a from "../people/core.js";
export const owner = a.z
  .object({
    studentId: a.param.optional(),
    admissionId: a.param.optional(),
    parentId: a.param.optional(),
    teacherId: a.param.optional(),
    staffId: a.param.optional(),
  })
  .strict();
export type Owner = {
  studentId?: number | null;
  admissionId?: number | null;
  parentId?: number | null;
  teacherId?: number | null;
  staffId?: number | null;
};
export const fields = {
  id: true,
  category: true,
  originalName: true,
  contentType: true,
  sizeBytes: true,
  createdAt: true,
  verified: true,
  verifiedAt: true,
  actorId: true,
  verifiedById: true,
};
export async function authorize(c: a.Reader, o: Owner, category?: string) {
  const { teacherId, staffId, studentId, parentId, admissionId } = o,
    { schoolId, tx } = c;
  const ids = [teacherId, staffId, studentId, parentId, admissionId].filter(Boolean);
  a.invalid(ids.length !== 1);
  const id = a.id.parse(ids[0]),
    where = { schoolId, id };
  const kind = teacherId
    ? "teacher"
    : staffId
      ? "staff"
      : studentId
        ? "student"
        : parentId
          ? "parent"
          : "admission";
  a.allow(c, kind + ".read");
  await a.feature(c, kind);
  if (teacherId || staffId) a.allow(c, "document.employee");
  const categories = {
    teacher: ["QUALIFICATION", "ONBOARDING"],
    staff: ["ONBOARDING"],
    parent: ["GUARDIAN"],
    student: ["TRANSFER", "PREVIOUS_SCHOOL", "ADMISSION"],
    admission: ["ADMISSION", "TRANSFER", "PREVIOUS_SCHOOL"],
  };
  if (category) a.invalid(category !== "PHOTO" && !categories[kind].includes(category));
  const select = { id: true };
  a.requireRow(
    teacherId
      ? await tx.teacher.findFirst({ where, select })
      : staffId
        ? await tx.staff.findFirst({ where, select })
        : studentId
          ? await tx.student.findFirst({ where, select })
          : parentId
            ? await tx.parent.findFirst({ where, select })
            : await tx.admission.findFirst({ where, select }),
  );
}
export async function one(c: a.Reader, id: number) {
  const row = a.requireRow(
    await c.tx.privateDocument.findFirst({ where: { schoolId: c.schoolId, id, deletedAt: null } }),
  );
  await authorize(c, row);
  return row;
}
export async function list(c: a.Reader, query: unknown) {
  const { page, limit, direction, ...o } = owner.extend(a.paging.shape).parse(query);
  const q = { page, limit, direction };
  await authorize(c, o);
  return c.tx.privateDocument.findMany({
    where: { schoolId: c.schoolId, ...o, deletedAt: null },
    select: fields,
    ...a.page(q),
    orderBy: { id: q.direction },
  });
}
