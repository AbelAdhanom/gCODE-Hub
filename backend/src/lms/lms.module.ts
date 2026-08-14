import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { LmsClientService } from './lms-client.service';
import { LmsSyncService } from './lms-sync.service';
import { LmsController } from './lms.controller';

@Module({
  imports: [DatabaseModule],
  providers: [LmsClientService, LmsSyncService],
  controllers: [LmsController],
  exports: [LmsClientService, LmsSyncService],
})
export class LmsModule {}
