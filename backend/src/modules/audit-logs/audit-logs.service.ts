import { Injectable } from '@nestjs/common';
import { AuditAction } from '@prisma/client';
import { DatabaseService } from '../../database/database.service';

interface RecordAuditDto {
    actorId?: string;
    action: AuditAction;
    entity: string;
    entityId?: string;
    changes?: Record<string, unknown> | null;
    ipAddress?: string;
}

@Injectable()
export class AuditLogsService {
    constructor(private db: DatabaseService) { }

    async record(dto: RecordAuditDto): Promise<void> {
        await this.db.auditLog.create({
            data: {
                userId: dto.actorId,
                action: dto.action,
                entity: dto.entity,
                entityId: dto.entityId,
                changes: dto.changes as object ?? null,
                ipAddress: dto.ipAddress,
            },
        });
    }
}
