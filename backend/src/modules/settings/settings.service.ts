import { Injectable } from '@nestjs/common';
import { SettingsRepository } from './settings.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { UpsertSettingDto } from './dto/upsert-setting.dto';

@Injectable()
export class SettingsService {
    constructor(
        private repo: SettingsRepository,
        private auditLogs: AuditLogsService,
    ) {}

    findAll() {
        return this.repo.findAll();
    }

    findByKey(key: string) {
        return this.repo.findByKey(key);
    }

    async upsert(key: string, dto: UpsertSettingDto, actorId: string) {
        const setting = await this.repo.upsert(key, dto.value);

        await this.auditLogs.record({
            actorId,
            action: 'update',
            entity: 'setting',
            entityId: key,
            changes: { value: dto.value },
        });

        return { success: true, data: setting };
    }
}
