import type { RequestHandler } from "express";
import { current, enabled } from "../models/plan/entitlements.js";
import { schoolActor } from "./permission.middleware.js";
export const checkSubscription =
  (feature: string): RequestHandler =>
  async (_req, res, next) => {
    const { plan } = await current(schoolActor(res).schoolId);
    if (!enabled(plan.features, feature))
      return res.status(403).json({ message: "Feature unavailable" });
    next();
  };
