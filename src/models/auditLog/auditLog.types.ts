export interface CreateAuditLogDTO {
  schoolId: number;
  userId?: number | null;

  action: string;
  entity: string;
  entityId?: number | null;

  oldData?: any;
  newData?: any;

  description?: string | null;

  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface AuditLogQuery {
  action?: string;
  entity?: string;
  entityId?: number;
  userId?: number;

  fromDate?: Date;
  toDate?: Date;

  page?: number;
  limit?: number;
}