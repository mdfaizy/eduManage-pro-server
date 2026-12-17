import { logFailure } from "../../utils/diagnostics.js";
import { Request, Response } from "express";

import service from "./auditLog.service.js";

class AuditLogController {
  // =====================================================
  // GET ALL
  // =====================================================

  async getAll(
    req: Request,
    res: Response
  ) {
    try {
      const schoolId =
        Number(
          (req as any).user?.schoolId
        );

      if (!schoolId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const {
        action,
        entity,
        entityId,
        userId,
        fromDate,
        toDate,
        page,
        limit,
      } = req.query;

      const result =
        await service.getAll(
          schoolId,
          {
            action:
              typeof action === "string"
                ? action
                : undefined,

            entity:
              typeof entity === "string"
                ? entity
                : undefined,

            entityId:
              entityId !== undefined
                ? Number(entityId)
                : undefined,

            userId:
              userId !== undefined
                ? Number(userId)
                : undefined,

            fromDate:
              typeof fromDate === "string"
                ? new Date(fromDate)
                : undefined,

            toDate:
              typeof toDate === "string"
                ? new Date(toDate)
                : undefined,

            page:
              page !== undefined
                ? Number(page)
                : 1,

            limit:
              limit !== undefined
                ? Number(limit)
                : 50,
          }
        );

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      logFailure("Get Audit Logs Error:", error);

      return res.status(400).json({
        success: false,
        message:
          error?.message ||
          "Failed to fetch audit logs",
      });
    }
  }

  // =====================================================
  // GET ONE
  // =====================================================

  async getOne(
    req: Request,
    res: Response
  ) {
    try {
      const schoolId =
        Number(
          (req as any).user?.schoolId
        );

      const id =
        Number(req.params.id);

      if (!schoolId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const data =
        await service.getOne(
          id,
          schoolId
        );

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error: any) {
      return res.status(404).json({
        success: false,
        message:
          error?.message ||
          "Audit log not found",
      });
    }
  }

  // =====================================================
  // GET BY ENTITY
  // =====================================================

  async getByEntity(
    req: Request,
    res: Response
  ) {
    try {
      const schoolId =
        Number(
          (req as any).user?.schoolId
        );

      const entity =
        String(req.params.entity);

      const entityId =
        Number(req.params.entityId);

      if (!schoolId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const data =
        await service.getByEntity(
          entity,
          entityId,
          schoolId
        );

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message:
          error?.message ||
          "Failed to fetch entity audit logs",
      });
    }
  }

  // =====================================================
  // GET BY USER
  // =====================================================

  async getByUser(
    req: Request,
    res: Response
  ) {
    try {
      const schoolId =
        Number(
          (req as any).user?.schoolId
        );

      const userId =
        Number(req.params.userId);

      if (!schoolId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const data =
        await service.getByUser(
          userId,
          schoolId
        );

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message:
          error?.message ||
          "Failed to fetch user audit logs",
      });
    }
  }

  // =====================================================
  // GET BY ACTION
  // =====================================================

  async getByAction(
    req: Request,
    res: Response
  ) {
    try {
      const schoolId =
        Number(
          (req as any).user?.schoolId
        );

      const action =
        String(req.params.action);

      if (!schoolId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const data =
        await service.getByAction(
          action,
          schoolId
        );

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message:
          error?.message ||
          "Failed to fetch action audit logs",
      });
    }
  }
}

export default new AuditLogController();