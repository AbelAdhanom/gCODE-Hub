import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { PartnershipsService } from './partnerships.service';
import { PartnershipsController } from './partnerships.controller';
import { AdminPartnershipsController } from './admin-partnerships.controller';

@Module({
  imports: [DatabaseModule, AuthModule, NotificationsModule],
  controllers: [PartnershipsController, AdminPartnershipsController],
  providers: [PartnershipsService],
  exports: [PartnershipsService],
})
export class PartnershipsModule {}
