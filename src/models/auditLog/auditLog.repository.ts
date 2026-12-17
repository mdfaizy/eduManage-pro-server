import prisma from "../../config/prisma.js";

import {
  CreateAuditLogDTO,
  AuditLogQuery,
} from "./auditLog.types.js";

const userSelect = {
  id: true,
  name: true,
  email: true,
};

class AuditLogRepository {
  // =====================================================
  // CREATE
  // =====================================================

  async create(data: CreateAuditLogDTO) {
    return prisma.auditLog.create({
      data: {
        schoolId: data.schoolId,

        userId:
          data.userId ?? null,

        action: data.action,
        entity: data.entity,

        entityId:
          data.entityId ?? null,

        oldData:
          data.oldData !== undefined
            ? data.oldData
            : undefined,

        newData:
          data.newData !== undefined
            ? data.newData
            : undefined,

        description:
          data.description ?? null,

        ipAddress:
          data.ipAddress ?? null,

        userAgent:
          data.userAgent ?? null,
      },

      include: {
        user: {
          select: userSelect,
        },
      },
    });
  }

  // =====================================================
  // GET ONE
  // =====================================================

  async getOne(
    id: number,
    schoolId: number
  ) {
    return prisma.auditLog.findFirst({
      where: {
        id,
        schoolId,
      },

      include: {
        user: {
          select: userSelect,
        },
      },
    });
  }

  // =====================================================
  // GET ALL
  // =====================================================

  async getAll(
    schoolId: number,
    query: AuditLogQuery = {}
  ) {
    const {
      action,
      entity,
      entityId,
      userId,
      fromDate,
      toDate,
      page = 1,
      limit = 50,
    } = query;

    const safePage =
      Math.max(Number(page) || 1, 1);

    const safeLimit =
      Math.min(
        Math.max(Number(limit) || 50, 1),
        100
      );

    const skip =
      (safePage - 1) * safeLimit;

    const where: any = {
      schoolId,
    };

    if (action) {
      where.action = action;
    }

    if (entity) {
      where.entity = entity;
    }

    if (entityId !== undefined) {
      where.entityId = entityId;
    }

    if (userId !== undefined) {
      where.userId = userId;
    }

    if (fromDate || toDate) {
      where.createdAt = {};

      if (fromDate) {
        where.createdAt.gte = fromDate;
      }

      if (toDate) {
        where.createdAt.lte = toDate;
      }
    }

    const [data, total] =
      await prisma.$transaction([
        prisma.auditLog.findMany({
          where,

          include: {
            user: {
              select: userSelect,
            },
          },

          orderBy: {
            createdAt: "desc",
          },

          skip,
          take: safeLimit,
        }),

        prisma.auditLog.count({
          where,
        }),
      ]);

    return {
      data,

      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages:
          total > 0
            ? Math.ceil(
                total / safeLimit
              )
            : 0,
      },
    };
  }

  // =====================================================
  // GET BY ENTITY
  // =====================================================

  async getByEntity(
    entity: string,
    entityId: number,
    schoolId: number
  ) {
    return prisma.auditLog.findMany({
      where: {
        schoolId,
        entity,
        entityId,
      },

      include: {
        user: {
          select: userSelect,
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });
  }

  // =====================================================
  // GET BY USER
  // =====================================================

  async getByUser(
    userId: number,
    schoolId: number
  ) {
    return prisma.auditLog.findMany({
      where: {
        schoolId,
        userId,
      },

      include: {
        user: {
          select: userSelect,
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });
  }

  // =====================================================
  // GET BY ACTION
  // =====================================================

  async getByAction(
    action: string,
    schoolId: number
  ) {
    return prisma.auditLog.findMany({
      where: {
        schoolId,
        action,
      },

      include: {
        user: {
          select: userSelect,
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });
  }
}

export default new AuditLogRepository();