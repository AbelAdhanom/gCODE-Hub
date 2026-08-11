import { Module } from '@nestjs/common';
import {
    PublicServiceOfferingsController,
    AdminServiceOfferingsController,
} from './service-offerings.controller';
import { ServiceOfferingsService } from './service-offerings.service';
import { ServiceOfferingsRepository } from './service-offerings.repository';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
    imports: [AuditLogsModule],
    controllers: [PublicServiceOfferingsController, AdminServiceOfferingsController],
    providers: [ServiceOfferingsService, ServiceOfferingsRepository],
    exports: [ServiceOfferingsService],
})
export class ServiceOfferingsModule {}
