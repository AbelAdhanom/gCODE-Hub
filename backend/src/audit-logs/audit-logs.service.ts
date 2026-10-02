import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class AuditLogsService {
  constructor(private db: DatabaseService) {}

  async getAuditLogs(limit = 100, skip = 0) {
    const [data, total] = await Promise.all([
      this.db.auditLog.findMany({
        take: limit,
        skip,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { fullName: true, email: true },
          },
        },
      }),
      this.db.auditLog.count(),
    ]);

    return {
      data,
      total,
      limit,
      skip,
    };
  }
}
