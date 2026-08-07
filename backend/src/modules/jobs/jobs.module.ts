import { Module } from '@nestjs/common';
import { JobsController } from './jobs.controller';
import { JobsService } from './jobs.service';
import { JobsRepository } from './jobs.repository';
import { CountdownController } from './countdown.controller';
import { CountdownService } from './countdown.service';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
    imports: [AuditLogsModule, NotificationsModule],
    controllers: [JobsController, CountdownController],
    providers: [JobsService, JobsRepository, CountdownService],
    exports: [JobsService, CountdownService],
})
export class JobsModule { }
