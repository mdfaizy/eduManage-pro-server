import prisma from "../../config/prisma.js";
import { audit } from "../school/school.repository.js";
import type { CreatePlanValidation, UpdatePlanValidation } from "./plan.validation.js";
import type { Plan } from "../../generated/prisma/index.js";
import { ApiError } from "../../middlewares/error.middleware.js";

function snapshot(p: Plan) {
  return {
    ...p,
    price: p.price.toFixed(2),
    storageLimit: p.storageLimit?.toFixed(2) ?? null,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}
export const PlanService = {
  create(actor: number, data: CreatePlanValidation) {
    return prisma.$transaction(async (tx) => {
      const plan = await tx.plan.create({ data: { ...data, features: data.features ?? {} } });
      await audit(tx, actor, null, "plan.created", "Plan", plan.id, { after: snapshot(plan) });
      return plan;
    });
  },
  update(actor: number, id: number, data: UpdatePlanValidation) {
    return prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM Plan WHERE id=${id} FOR UPDATE`;
      const old = await tx.plan.findUnique({ where: { id } });
      if (!old) throw new ApiError(404, "Plan not found");
      if (
        ((data.billingCycle && data.billingCycle !== old.billingCycle) ||
          (data.currency && data.currency !== old.currency)) &&
        (await tx.schoolSubscription.count({ where: { planId: id } }))
      )
        throw new ApiError(409, "Create a new plan for cycle or currency changes");
      const plan = await tx.plan.update({ where: { id }, data });
      await audit(tx, actor, null, "plan.updated", "Plan", id, {
        before: snapshot(old),
        after: snapshot(plan),
      });
      return plan;
    });
  },
};
