import { Module } from '@nestjs/common';
import { FaqsService } from './faqs.service';
import { PublicFaqsController, AdminFaqsController } from './faqs.controller';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [PublicFaqsController, AdminFaqsController],
  providers: [FaqsService],
  exports: [FaqsService],
})
export class FaqsModule {}
