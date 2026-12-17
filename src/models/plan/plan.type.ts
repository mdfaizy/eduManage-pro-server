
import { BillingCycle, Prisma, Plan } from "../../generated/prisma/index.js";

export type PlanResponse = Plan;

export interface PlanFilters {
  isActive?: boolean;
  billingCycle?: BillingCycle;
}

export type CreatePlanInput = Prisma.PlanCreateInput;

export type UpdatePlanInput = Prisma.PlanUpdateInput;

export interface PlanStatusInput {
  isActive: boolean;
}

export interface PlanListResponse {
  data: PlanResponse[];
  total: number;
}
