import { Module } from '@nestjs/common';
import { CommunicationsService } from './communications.service';
import { PublicCommunicationsController, AdminCommunicationsController } from './communications.controller';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [PublicCommunicationsController, AdminCommunicationsController],
  providers: [CommunicationsService],
  exports: [CommunicationsService],
})
export class CommunicationsModule {}
