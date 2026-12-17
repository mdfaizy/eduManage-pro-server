import * as a from "../people/core.js";

import { reserve } from "../plan/entitlements.js";
import type { SchoolTx } from "../../config/prisma.js";
import type { Prisma } from "../../generated/prisma/index.js";
export class StudentRepository {
  async create(tx: SchoolTx, data: Prisma.StudentUncheckedCreateInput) {
    await reserve(tx, data.schoolId, "student");
    return tx.student.create({ data });
  }
}
export const fields = { id: true, name: true, studentCode: true, isActive: true };
export function visible(c: a.Reader): Prisma.StudentWhereInput {
  if (a.family(c)) return a.student(c);
  if (!a.teacher(c)) return {};
  const duty = {
    schoolId: c.schoolId,
    teacher: { ...a.employed(c.schoolId), userId: c.userId },
    yearRecord: { isActive: true },
  };
  return {
    academicRecords: {
      some: {
        schoolId: c.schoolId,
        isCurrent: true,
        status: "ACTIVE",
        academicYear: { isActive: true },
        section: { OR: [{ classTeachers: { some: duty } }, { teacherSubjects: { some: duty } }] },
      },
    },
  };
}
export async function one(c: a.Reader, id: number) {
  const privateProfile = !a.teacher(c) && !c.roles.includes("ACCOUNTANT");
  const row = await c.tx.student.findFirst({
    where: { id, schoolId: c.schoolId, isDeleted: false, ...visible(c) },
    select: {
      ...fields,
      ...(privateProfile
        ? { dob: true, gender: true, address: true, phoneNumber: true, email: true }
        : {}),
      ...(!a.family(c) && privateProfile
        ? { parents: { where: { schoolId: c.schoolId, isActive: true }, select: { parentId: true } } }
        : {}),
    },
  });
  if (!row && (a.teacher(c) || a.family(c))) throw a.deny();
  return a.requireRow(row);
}
export function list(c: a.Reader, query: unknown) {
  const q = a.directory.extend({ active: a.z.enum(["true", "false"]).optional() }).parse(query);
  return c.tx.student.findMany({
    where: {
      schoolId: c.schoolId,
      isDeleted: false,
      ...visible(c),
      isActive: q.active === undefined ? undefined : q.active === "true",
      ...(q.search
        ? { OR: [{ name: { contains: q.search } }, { studentCode: { contains: q.search } }] }
        : {}),
    },
    select: fields,
    orderBy: { id: q.direction },
    ...a.page(q),
  });
}
