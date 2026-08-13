import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { VacanciesService } from './vacancies.service';
import { VacanciesRepository } from './vacancies.repository';
import { PublicVacanciesController } from './public-vacancies.controller';
import { AdminVacanciesController } from './admin-vacancies.controller';

@Module({
  imports: [DatabaseModule],
  providers: [VacanciesService, VacanciesRepository],
  controllers: [PublicVacanciesController, AdminVacanciesController],
  exports: [VacanciesService],
})
export class VacanciesModule {}
