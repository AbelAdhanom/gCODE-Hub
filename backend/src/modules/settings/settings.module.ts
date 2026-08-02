import { Module } from '@nestjs/common';
import { SettingsController } from './settings.controller';
import { SettingsService } from './settings.service';
import { SettingsRepository } from './settings.repository';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
    imports: [AuditLogsModule],
    controllers: [SettingsController],
    providers: [SettingsService, SettingsRepository],
})
export class SettingsModule {}
