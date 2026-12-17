import { randomBytes } from "node:crypto";
import type { z } from "zod";
import prisma, { type SchoolTx } from "../../config/prisma.js";
import { ApiError } from "../../middlewares/error.middleware.js";
import { schoolLock, audit } from "./school.repository.js";
import type { create, profile } from "./school.validation.js";

export async function insertSchool(tx: SchoolTx, actor: number, data: z.infer<typeof create>) {
  const school = await tx.school.create({
    data: {
      ...data,
      code: data.code ?? randomBytes(8).toString("hex").toUpperCase(),
      createdById: actor,
    },
  });
  await audit(tx, actor, school.id, "school.created", "School", school.id);
  return school;
}
export const SchoolService = {
  create: (actor: number, data: z.infer<typeof create>) =>
    prisma.$transaction((tx) => insertSchool(tx, actor, data)),
  update: (actor: number, id: number, data: z.infer<typeof profile>) =>
    prisma.$transaction(async (tx) => {
      await schoolLock(tx, id);
      const school = await tx.school.update({ where: { id }, data });
      await audit(tx, actor, id, "school.updated", "School", id, { fields: Object.keys(data) });
      return school;
    }),
  state: (
    actor: number,
    id: number,
    action: "activate" | "block" | "unblock" | "delete" | "restore",
    reason?: string,
    userId?: number,
  ) =>
    prisma.$transaction(async (tx) => {
      const old = await schoolLock(tx, id, action === "restore");
      if (
        (action === "restore" && !old.deletedAt) ||
        (action === "activate" && old.status === "BLOCKED") ||
        (action === "unblock" && old.status !== "BLOCKED")
      )
        throw new ApiError(409, "Invalid school transition");
      if (userId) {
        const changed = await tx.user.updateMany({
          where: {
            id: userId,
            schoolId: id,
            isDeleted: false,
            emailVerified: true,
            roles: { some: { role: { schoolId: id, name: "SCHOOL_ADMIN", isSystem: true } } },
          },
          data: { isActive: true },
        });
        if (!changed.count) throw new ApiError(404, "Verified administrator not found");
      }
      const school = await tx.school.update({
        where: { id },
        data:
          action === "delete"
            ? { deletedAt: new Date() }
            : action === "restore"
              ? { deletedAt: null }
              : { status: action === "block" ? "BLOCKED" : "ACTIVE", blockedReason: reason ?? null },
      });
      if (action === "delete" || action === "block")
        await tx.token.updateMany({
          where: { user: { schoolId: id }, isRevoked: false },
          data: { isRevoked: true },
        });
      await audit(tx, actor, id, "school." + action, "School", id, {
        previous: old.status,
        status: school.status,
        userId: userId ?? null,
      });
      return school;
    }),
};
