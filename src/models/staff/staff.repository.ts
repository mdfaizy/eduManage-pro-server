import * as a from "../people/core.js";
import { reserve } from "../plan/entitlements.js";
import { type SchoolTx } from "../../config/prisma.js";
import type { Prisma } from "../../generated/prisma/index.js";
export const status = a.z.enum(["ACTIVE", "ON_LEAVE", "RESIGNED", "TERMINATED"]);
export const profile = a.z
  .object({
    gender: a.name.optional(),
    joiningDate: a.date.optional(),
    employmentType: a.name.optional(),
    qualification: a.name.optional(),
    designationId: a.id,
    name: a.name.optional(),
  })
  .strict();
export const input = profile.extend({
  employeeCode: a.name.optional(),
  userId: a.id.optional(),
  email: a.email.optional(),
  mobile: a.phone.optional(),
  phone: a.phone.optional(),
  invite: a.z.boolean().optional(),
});
export const account = {
  select: { id: true, name: true, isActive: true, emailVerified: true, suspendedAt: true },
};
export async function one(c: a.Reader, id: number, includeArchived = false) {
  return a.requireRow(
    await c.tx.staff.findFirst({
      where: { id, schoolId: c.schoolId, deletedAt: includeArchived ? undefined : null },
      select: {
        id: true,
        schoolId: true,
        userId: true,
        employeeCode: true,
        employmentType: true,
        joiningDate: true,
        qualification: true,
        gender: true,
        designationId: true,
        status: true,
        leavingDate: true,
        deletedAt: true,
        user: account,
        designation: { select: { id: true, name: true } },
      },
    }),
  );
}
export function list(c: a.Reader, query: unknown) {
  const q = a.directory
    .extend({ status: status.optional(), designationId: a.param.optional() })
    .parse(query);
  return c.tx.staff.findMany({
    where: {
      schoolId: c.schoolId,
      deletedAt: null,
      status: q.status,
      designationId: q.designationId,
      OR: q.search
        ? [{ user: { name: { contains: q.search } } }, { employeeCode: { contains: q.search } }]
        : undefined,
    },
    select: { id: true, employeeCode: true, user: account, status: true, designationId: true },
    ...a.page(q),
    orderBy: { id: q.direction },
  });
}
export class StaffRepository {
  async insert(tx: SchoolTx, data: Prisma.StaffUncheckedCreateInput) {
    await reserve(tx, data.schoolId, "staff");
    return tx.staff.create({ data });
  }
}
