import { Module } from '@nestjs/common';
import { ServiceOfferingsService } from './services.service';
import { ServiceOfferingsRepository } from './services.repository';
import { PublicServiceOfferingsController } from './public-services.controller';
import { AdminServiceOfferingsController } from './admin-services.controller';
import { PublicTrainingApplicationsController } from './public-training-applications.controller';
import { AdminTrainingApplicationsController } from './admin-training-applications.controller';
import { DatabaseModule } from '../database/database.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [DatabaseModule, NotificationsModule],
  controllers: [PublicServiceOfferingsController, AdminServiceOfferingsController, PublicTrainingApplicationsController, AdminTrainingApplicationsController],
  providers: [ServiceOfferingsService, ServiceOfferingsRepository],
  exports: [ServiceOfferingsService],
})
export class ServicesModule {}
