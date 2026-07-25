import { Module } from '@nestjs/common';
import { ProfilesController } from './profiles.controller';
import { ProfilesService } from './profiles.service';
import { ProfilesRepository } from './profiles.repository';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
    imports: [AuditLogsModule],
    controllers: [ProfilesController],
    providers: [ProfilesService, ProfilesRepository],
    exports: [ProfilesService],
})
export class ProfilesModule { }
