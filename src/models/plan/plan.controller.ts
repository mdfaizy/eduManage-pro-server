import type { RequestHandler } from "express";
import { principal } from "../../middlewares/permission.middleware.js";
import { ApiError } from "../../middlewares/error.middleware.js";
import { id } from "../school/school.validation.js";
import { PlanRepository } from "./plan.repository.js";
import { PlanService } from "./plan.service.js";
import * as input from "./plan.validation.js";

export const PlanController = {
  async createPlan(req, res) {
    const data = await PlanService.create(principal(res).id, input.createPlanSchema.parse(req.body));
    res.status(201).json({ success: true, message: "Plan created successfully", data });
  },
  async listPlans(req, res) {
    const where = input.planQuerySchema.parse(req.query);
    if (principal(res).schoolId !== null) where.isActive = true;
    res.json({ success: true, data: await PlanRepository.list(where) });
  },
  async getPlan(req, res) {
    const data = await PlanRepository.get(id.parse(req.params.id), principal(res).schoolId === null);
    if (!data) throw new ApiError(404, "Plan not found");
    res.json({ success: true, data });
  },
  async updatePlan(req, res) {
    const changes =
      req.method === "PATCH"
        ? input.planStatusSchema.parse(req.body)
        : input.updatePlanSchema.parse(req.body);
    const data = await PlanService.update(principal(res).id, id.parse(req.params.id), changes);
    res.json({ success: true, message: "Plan updated successfully", data });
  },
  async history(req, res) {
    res.json({ success: true, data: await PlanRepository.history(id.parse(req.params.id)) });
  },
} satisfies Record<string, RequestHandler>;
