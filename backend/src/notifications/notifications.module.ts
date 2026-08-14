import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { NotificationsService } from './notifications.service';
import { EmailService } from './email.service';
import { NotificationsController } from './notifications.controller';

@Module({
  imports: [DatabaseModule],
  providers: [NotificationsService, EmailService],
  controllers: [NotificationsController],
  exports: [NotificationsService, EmailService],
})
export class NotificationsModule {}
