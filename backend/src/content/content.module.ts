import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { ContentRepository } from './content.repository';
import { ContentService } from './content.service';
import { PublicContentController } from './public-content.controller';
import { AdminContentController } from './admin-content.controller';

@Module({
  imports: [DatabaseModule, AuthModule, NotificationsModule],
  providers: [ContentRepository, ContentService],
  controllers: [PublicContentController, AdminContentController],
  exports: [ContentService],
})
export class ContentModule {}
