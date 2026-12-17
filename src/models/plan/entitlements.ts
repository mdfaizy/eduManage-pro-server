import { Prisma } from "../../generated/prisma/index.js";
const tables = {
  student: Prisma.sql`Student`,
  teacher: Prisma.sql`Teacher`,
  staff: Prisma.sql`Staff`,
  class: Prisma.sql`Class`,
};
const live = {
  student: Prisma.sql`isDeleted=0`,
  class: Prisma.sql`isDeleted=0`,
  teacher: Prisma.sql`deletedAt IS NULL`,
  staff: Prisma.sql`deletedAt IS NULL`,
};
import prisma, { type SchoolTx } from "../../config/prisma.js";
import type { Plan } from "../../generated/prisma/index.js";
import { ApiError } from "../../middlewares/error.middleware.js";
import { schoolLock } from "../school/school.repository.js";

export function enabled(features: Plan["features"], resource: string) {
  if (Array.isArray(features)) return features.includes(resource);
  if (!features || typeof features !== "object") return false;
  const modules = features.modules;
  if (modules && typeof modules === "object" && !Array.isArray(modules))
    return modules[resource] === true;
  // Pre-catalog plans only restrict explicitly configured modules.
  return !(resource in features) || features[resource] === true;
}
export async function current(schoolId: number, tx: SchoolTx = prisma) {
  const now = new Date();
  const subscription = await tx.schoolSubscription.findFirst({
    where: {
      schoolId,
      status: { in: ["TRIAL", "ACTIVE"] },
      school: { status: "ACTIVE", deletedAt: null },
      startDate: { lte: now },
      endDate: { gt: now },
    },
    include: { plan: true },
  });
  if (!subscription) throw new ApiError(403, "Active subscription required");
  return subscription;
}
export function limits(p: Plan) {
  const staff =
    p.features && typeof p.features === "object" && !Array.isArray(p.features)
      ? p.features.staffLimit
      : null;
  return {
    student: p.studentLimit,
    teacher: p.teacherLimit,
    staff: typeof staff === "number" ? staff : null,
    class: p.classLimit,
    admin: p.adminLimit,
  };
}
export async function usage(tx: SchoolTx, schoolId: number) {
  const student = await tx.student.count({ where: { schoolId, isDeleted: false } });
  const teacher = await tx.teacher.count({ where: { schoolId, deletedAt: null } });
  const staff = await tx.staff.count({ where: { schoolId, deletedAt: null } });
  const classes = await tx.class.count({ where: { schoolId, isDeleted: false } });
  const admin = await tx.user.count({
    where: { schoolId, isDeleted: false, roles: { some: { role: { schoolId, name: "SCHOOL_ADMIN" } } } },
  });
  return { student, teacher, staff, class: classes, admin };
}
export async function checkFit(tx: SchoolTx, schoolId: number, plan: Plan) {
  const caps = limits(plan),
    counts = await usage(tx, schoolId);
  for (const key of ["student", "teacher", "staff", "class", "admin"] as const) {
    const cap = caps[key];
    if (cap !== null && counts[key] > cap) throw new ApiError(409, key + " limit exceeded");
  }
}
export async function reserve(
  tx: SchoolTx,
  schoolId: number,
  key: "student" | "teacher" | "staff" | "class",
) {
  await schoolLock(tx, schoolId);
  const { plan } = await current(schoolId, tx);
  if (!enabled(plan.features, key)) throw new ApiError(403, "Feature unavailable");
  const cap = limits(plan)[key];
  if (cap === null) return;
  // Current locking reads also cover admissions that already opened a repeatable-read snapshot.
  const counts = await tx.$queryRaw<{ n: bigint }[]>(
    Prisma.sql`SELECT COUNT(*) n FROM ${tables[key]} WHERE schoolId=${schoolId} AND ${live[key]} FOR UPDATE`,
  );
  if (Number(counts[0].n) >= cap) throw new ApiError(409, key + " limit reached");
}
