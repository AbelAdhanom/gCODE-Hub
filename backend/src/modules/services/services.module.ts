import { Module } from '@nestjs/common';
import { ServicesController, AdminPortfolioController } from './services.controller';
import { ServicesService } from './services.service';
import { ServicesRepository } from './services.repository';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
    imports: [AuditLogsModule],
    controllers: [ServicesController, AdminPortfolioController],
    providers: [ServicesService, ServicesRepository],
    exports: [ServicesService],
})
export class ServicesModule {}
