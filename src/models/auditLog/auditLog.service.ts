import repository from "./auditLog.repository.js";

import {
  CreateAuditLogDTO,
  AuditLogQuery,
} from "./auditLog.types.js";

class AuditLogService {
  // =====================================================
  // CREATE AUDIT LOG
  // =====================================================

  async create(
    data: CreateAuditLogDTO
  ) {
    // ---------------------------------------------------
    // SCHOOL
    // ---------------------------------------------------

    if (
      !Number.isInteger(data.schoolId) ||
      data.schoolId <= 0
    ) {
      throw new Error("Invalid school ID");
    }

    // ---------------------------------------------------
    // USER
    // ---------------------------------------------------

    if (
      data.userId !== undefined &&
      data.userId !== null &&
      (
        !Number.isInteger(data.userId) ||
        data.userId <= 0
      )
    ) {
      throw new Error("Invalid user ID");
    }

    // ---------------------------------------------------
    // ACTION
    // ---------------------------------------------------

    if (
      typeof data.action !== "string" ||
      !data.action.trim()
    ) {
      throw new Error(
        "Audit action is required"
      );
    }

    // ---------------------------------------------------
    // ENTITY
    // ---------------------------------------------------

    if (
      typeof data.entity !== "string" ||
      !data.entity.trim()
    ) {
      throw new Error(
        "Audit entity is required"
      );
    }

    // ---------------------------------------------------
    // ENTITY ID
    // ---------------------------------------------------

    if (
      data.entityId !== undefined &&
      data.entityId !== null &&
      (
        !Number.isInteger(data.entityId) ||
        data.entityId <= 0
      )
    ) {
      throw new Error(
        "Invalid entity ID"
      );
    }

    // ---------------------------------------------------
    // NORMALIZE
    // ---------------------------------------------------

    const action =
      data.action
        .trim()
        .toUpperCase();

    const entity =
      data.entity
        .trim()
        .toUpperCase();

    // ---------------------------------------------------
    // CREATE
    // ---------------------------------------------------

    return repository.create({
      ...data,

      action,
      entity,
    });
  }

  // =====================================================
  // GET ONE
  // =====================================================

  async getOne(
    id: number,
    schoolId: number
  ) {
    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      throw new Error(
        "Invalid audit log ID"
      );
    }

    if (
      !Number.isInteger(schoolId) ||
      schoolId <= 0
    ) {
      throw new Error(
        "Invalid school ID"
      );
    }

    const log =
      await repository.getOne(
        id,
        schoolId
      );

    if (!log) {
      throw new Error(
        "Audit log not found"
      );
    }

    return log;
  }

  // =====================================================
  // GET ALL
  // =====================================================

  async getAll(
    schoolId: number,
    query: AuditLogQuery = {}
  ) {
    if (
      !Number.isInteger(schoolId) ||
      schoolId <= 0
    ) {
      throw new Error(
        "Invalid school ID"
      );
    }

    const page =
      Number(query.page) || 1;

    const limit =
      Number(query.limit) || 50;

    if (
      !Number.isInteger(page) ||
      page <= 0
    ) {
      throw new Error(
        "Invalid page"
      );
    }

    if (
      !Number.isInteger(limit) ||
      limit <= 0 ||
      limit > 100
    ) {
      throw new Error(
        "Limit must be between 1 and 100"
      );
    }

    const normalizedQuery: AuditLogQuery = {
      ...query,

      action:
        query.action
          ?.trim()
          .toUpperCase(),

      entity:
        query.entity
          ?.trim()
          .toUpperCase(),

      page,
      limit,
    };

    return repository.getAll(
      schoolId,
      normalizedQuery
    );
  }

  // =====================================================
  // GET BY ENTITY
  // =====================================================

  async getByEntity(
    entity: string,
    entityId: number,
    schoolId: number
  ) {
    if (
      !entity ||
      !entity.trim()
    ) {
      throw new Error(
        "Entity is required"
      );
    }

    if (
      !Number.isInteger(entityId) ||
      entityId <= 0
    ) {
      throw new Error(
        "Invalid entity ID"
      );
    }

    if (
      !Number.isInteger(schoolId) ||
      schoolId <= 0
    ) {
      throw new Error(
        "Invalid school ID"
      );
    }

    return repository.getByEntity(
      entity.trim().toUpperCase(),
      entityId,
      schoolId
    );
  }

  // =====================================================
  // GET BY USER
  // =====================================================

  async getByUser(
    userId: number,
    schoolId: number
  ) {
    if (
      !Number.isInteger(userId) ||
      userId <= 0
    ) {
      throw new Error(
        "Invalid user ID"
      );
    }

    if (
      !Number.isInteger(schoolId) ||
      schoolId <= 0
    ) {
      throw new Error(
        "Invalid school ID"
      );
    }

    return repository.getByUser(
      userId,
      schoolId
    );
  }

  // =====================================================
  // GET BY ACTION
  // =====================================================

  async getByAction(
    action: string,
    schoolId: number
  ) {
    if (
      !action ||
      !action.trim()
    ) {
      throw new Error(
        "Action is required"
      );
    }

    if (
      !Number.isInteger(schoolId) ||
      schoolId <= 0
    ) {
      throw new Error(
        "Invalid school ID"
      );
    }

    return repository.getByAction(
      action.trim().toUpperCase(),
      schoolId
    );
  }
}

export default new AuditLogService();