import { Module } from '@nestjs/common';
import { ServiceOfferingsService } from './services.service';
import { ServiceOfferingsRepository } from './services.repository';
import { PublicServiceOfferingsController } from './public-services.controller';
import { AdminServiceOfferingsController } from './admin-services.controller';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [PublicServiceOfferingsController, AdminServiceOfferingsController],
  providers: [ServiceOfferingsService, ServiceOfferingsRepository],
  exports: [ServiceOfferingsService],
})
export class ServicesModule {}
