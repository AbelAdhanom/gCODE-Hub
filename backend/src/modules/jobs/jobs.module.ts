import { Module } from '@nestjs/common';
import { JobsController } from './jobs.controller';
import { JobsService } from './jobs.service';
import { JobsRepository } from './jobs.repository';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
    imports: [AuditLogsModule, NotificationsModule],
    controllers: [JobsController],
    providers: [JobsService, JobsRepository],
    exports: [JobsService],
})
export class JobsModule { }
