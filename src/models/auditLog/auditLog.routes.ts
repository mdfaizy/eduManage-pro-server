import { Router } from "express";

import {
  authMiddleware,
} from "../../middlewares/auth.js";

import controller
  from "./auditLog.controller.js";

const router = Router();

// =====================================================
// AUTHENTICATION
// =====================================================

router.use(authMiddleware);

// =====================================================
// GET ALL
// =====================================================

// GET /audit-logs
//
// Example:
// /audit-logs?page=1&limit=50
//
// Filter:
// /audit-logs?entity=PAYMENT
// /audit-logs?action=REFUND_COMPLETED
// /audit-logs?userId=2

router.get(
  "/",
  controller.getAll
);

// =====================================================
// GET BY ENTITY
// =====================================================

// GET /audit-logs/entity/PAYMENT/5

router.get(
  "/entity/:entity/:entityId",
  controller.getByEntity
);

// =====================================================
// GET BY USER
// =====================================================

// GET /audit-logs/user/2

router.get(
  "/user/:userId",
  controller.getByUser
);

// =====================================================
// GET BY ACTION
// =====================================================

// GET /audit-logs/action/REFUND_COMPLETED

router.get(
  "/action/:action",
  controller.getByAction
);

// =====================================================
// GET ONE
// =====================================================

// GET /audit-logs/10

router.get(
  "/:id",
  controller.getOne
);

export default router;