import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { ApplicantsService } from './applicants.service';
import { ApplicantsRepository } from './applicants.repository';
import { ApplicantsController } from './applicants.controller';

@Module({
  imports: [DatabaseModule],
  providers: [ApplicantsService, ApplicantsRepository],
  controllers: [ApplicantsController],
  exports: [ApplicantsService],
})
export class ApplicantsModule {}
