import { Router } from "express";
import { z } from "zod";
import prisma from "../../config/prisma.js";
import { authMiddleware } from "../../middlewares/auth.js";
import { authorizePermissions as allow, platformOnly } from "../../middlewares/permission.middleware.js";
import { page, id } from "./school.validation.js";
import { transactionView } from "../subscription/subscription.types.js";

const router = Router();
router.use(authMiddleware, platformOnly);
router.get("/dashboard", allow(["platform.dashboard.read"]), async (_req, res) => {
  const now = new Date();
  const [schools, pendingRequests, subscriptions, overdue] = await prisma.$transaction([
    prisma.school.groupBy({ by: ["status"], where: { deletedAt: null }, _count: true }),
    prisma.schoolRequest.count({ where: { status: "PENDING" } }),
    prisma.schoolSubscription.groupBy({ by: ["status"], _count: true }),
    prisma.schoolSubscription.count({
      where: { status: { in: ["ACTIVE", "TRIAL"] }, endDate: { lte: now } },
    }),
  ]);
  res.json({ success: true, data: { schools, pendingRequests, subscriptions, overdue } });
});
router.get("/subscriptions", allow(["platform.subscription.read"]), async (req, res) => {
  const { schoolId, status, ...pagination } = page
    .extend({
      schoolId: id.optional(),
      status: z.enum(["ACTIVE", "PENDING_PAYMENT", "TRIAL", "CANCELLED", "EXPIRED"]).optional(),
    })
    .parse(req.query);
  const where = { schoolId, status };
  const [data, total] = await prisma.$transaction([
    prisma.schoolSubscription.findMany({
      where,
      orderBy: { id: "desc" },
      take: pagination.limit,
      skip: (pagination.page - 1) * pagination.limit,
    }),
    prisma.schoolSubscription.count({ where }),
  ]);
  res.json({ success: true, data, total });
});
const dates = z.object({
  from: z.string().datetime().optional(),
  until: z.string().datetime().optional(),
  schoolId: id.optional(),
});
router.get("/revenue", allow(["platform.revenue.read"]), async (req, res) => {
  const { from, until, schoolId } = dates.parse(req.query);
  const data = await prisma.subscriptionTransaction.groupBy({
    by: ["currency", "status"],
    where: { schoolId, status: { in: ["SUCCESS", "REFUNDED"] }, updatedAt: { gte: from, lt: until } },
    _sum: { amount: true },
    _count: true,
  });
  res.json({ success: true, data });
});
router.get("/transactions", allow(["platform.billing.read"]), async (req, res) => {
  const {
    from,
    until,
    schoolId,
    limit,
    page: p,
    status,
  } = dates
    .merge(page)
    .extend({
      status: z.enum(["SUCCESS", "PENDING", "FAILED", "REFUNDED"]).optional(),
    })
    .parse(req.query);
  const where = { schoolId, status, createdAt: { gte: from, lt: until } };
  const [data, total] = await prisma.$transaction([
    prisma.subscriptionTransaction.findMany({
      where,
      select: transactionView,
      orderBy: { id: "desc" },
      take: limit,
      skip: (p - 1) * limit,
    }),
    prisma.subscriptionTransaction.count({ where }),
  ]);
  res.json({ success: true, data, total });
});
router.get("/audit-logs", allow(["platform.audit.read"]), async (req, res) => {
  const {
    schoolId,
    entity,
    entityId,
    limit,
    page: p,
  } = page
    .extend({ schoolId: id.optional(), entity: z.string().optional(), entityId: id.optional() })
    .parse(req.query);
  const where = { schoolId, entity, entityId, action: { startsWith: "SAAS." } };
  const [data, total] = await prisma.$transaction([
    prisma.auditLog.findMany({ where, orderBy: { id: "desc" }, take: limit, skip: (p - 1) * limit }),
    prisma.auditLog.count({ where }),
  ]);
  res.json({ success: true, data, total });
});
export default router;
