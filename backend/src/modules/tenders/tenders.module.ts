import { Module } from '@nestjs/common';
import { TendersController } from './tenders.controller';
import { TendersService } from './tenders.service';
import { TendersRepository } from './tenders.repository';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
    imports: [AuditLogsModule, NotificationsModule],
    controllers: [TendersController],
    providers: [TendersService, TendersRepository],
    exports: [TendersService],
})
export class TendersModule { }
