import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

export interface CreateAuditLogDto {
  userId?: string | null;
  action: 'create' | 'update' | 'delete' | 'login' | 'logout' | 'export';
  entity: string;
  entityId?: string | null;
  changes?: any;
  ipAddress?: string | null;
}

@Injectable()
export class AuditLogsService {
  private readonly logger = new Logger(AuditLogsService.name);

  constructor(private db: DatabaseService) {}

  async log(dto: CreateAuditLogDto) {
    try {
      return await this.db.auditLog.create({
        data: {
          userId: dto.userId || null,
          action: dto.action,
          entity: dto.entity,
          entityId: dto.entityId ? String(dto.entityId) : null,
          changes: dto.changes !== undefined ? dto.changes : undefined,
          ipAddress: dto.ipAddress || null,
        },
      });
    } catch (err) {
      this.logger.error(`Failed to record audit log: ${err.message}`);
      return null;
    }
  }

  async getAuditLogs(
    limit = 100,
    skip = 0,
    action?: string,
    entity?: string,
    search?: string,
  ) {
    const where: any = {};

    if (action && action !== 'all') {
      where.action = action;
    }

    if (entity && entity !== 'all') {
      where.entity = entity;
    }

    if (search && search.trim()) {
      const term = search.trim();
      where.OR = [
        { entity: { contains: term } },
        { entityId: { contains: term } },
        { ipAddress: { contains: term } },
        {
          user: {
            fullName: { contains: term },
          },
        },
        {
          user: {
            email: { contains: term },
          },
        },
      ];
    }

    const [data, total] = await Promise.all([
      this.db.auditLog.findMany({
        where,
        take: limit,
        skip,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { fullName: true, email: true },
          },
        },
      }),
      this.db.auditLog.count({ where }),
    ]);

    return {
      data,
      total,
      limit,
      skip,
    };
  }

  async getStats() {
    const [total, logins, creates, updates, deletes] = await Promise.all([
      this.db.auditLog.count(),
      this.db.auditLog.count({ where: { action: 'login' } }),
      this.db.auditLog.count({ where: { action: 'create' } }),
      this.db.auditLog.count({ where: { action: 'update' } }),
      this.db.auditLog.count({ where: { action: 'delete' } }),
    ]);

    return {
      total,
      logins,
      creates,
      updates,
      deletes,
    };
  }
}
