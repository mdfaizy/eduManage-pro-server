import prisma, { type SchoolTx } from "../../config/prisma.js";
import type { Prisma } from "../../generated/prisma/index.js";
import { ApiError } from "../../middlewares/error.middleware.js";
import type { z } from "zod";
import type { search as filters } from "./school.validation.js";

export async function schoolLock(tx: SchoolTx, id: number, deleted = false) {
  await tx.$queryRaw`SELECT id FROM School WHERE id=${id} FOR UPDATE`;
  const school = await tx.school.findUnique({ where: { id } });
  if (!school || (!deleted && school.deletedAt)) throw new ApiError(404, "School not found");
  return school;
}
export async function audit(
  tx: SchoolTx,
  userId: number | null,
  schoolId: number | null,
  action: string,
  entity: string,
  entityId: number,
  details?: Prisma.InputJsonObject,
) {
  await tx.auditLog.create({
    data: { userId, schoolId, action: "SAAS." + action, entity, entityId, newData: details },
  });
}
export const SchoolRepository = {
  async get(id: number) {
    const school = await prisma.school.findUnique({ where: { id, deletedAt: null } });
    if (!school) throw new ApiError(404, "School not found");
    return school;
  },
  async list({ page, limit, search, status, deleted }: z.infer<typeof filters>) {
    const where: Prisma.SchoolWhereInput = {
      status,
      deletedAt: deleted === "true" ? { not: null } : null,
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { email: { contains: search } },
              { code: { contains: search } },
            ],
          }
        : {}),
    };
    const [data, total] = await prisma.$transaction([
      prisma.school.findMany({ where, orderBy: { id: "desc" }, skip: (page - 1) * limit, take: limit }),
      prisma.school.count({ where }),
    ]);
    return { data, total, page, limit };
  },
};
