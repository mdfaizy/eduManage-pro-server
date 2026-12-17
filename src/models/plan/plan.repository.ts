import prisma from "../../config/prisma.js";
import type { PlanFilters } from "./plan.type.js";
export const PlanRepository = {
  get: (id: number, platform: boolean) =>
    prisma.plan.findFirst({ where: { id, ...(!platform && { isActive: true }) } }),
  list: (where: PlanFilters) =>
    prisma.plan.findMany({ where, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
  history: (entityId: number) =>
    prisma.auditLog.findMany({
      where: { entity: "Plan", entityId, action: { startsWith: "SAAS.plan." } },
      orderBy: { id: "desc" },
    }),
};
