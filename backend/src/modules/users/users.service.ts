import { Injectable } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { QueryUsersDto } from './dto/query-users.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';

@Injectable()
export class UsersService {
    constructor(
        private repo: UsersRepository,
        private auditLogs: AuditLogsService,
    ) {}

    findAll(dto: QueryUsersDto) {
        return this.repo.findAll(dto);
    }

    findById(id: string) {
        return this.repo.findById(id);
    }

    async updateStatus(id: string, dto: UpdateUserStatusDto, actorId: string) {
        const user = await this.repo.updateStatus(id, dto.status);

        await this.auditLogs.record({
            actorId,
            action: 'update',
            entity: 'user',
            entityId: id,
            changes: { status: dto.status },
        });

        return { success: true, data: user };
    }
}
