import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { CoursesService } from './courses.service';
import { CoursesRepository } from './courses.repository';
import { PublicCoursesController } from './public-courses.controller';
import { AdminCoursesController } from './admin-courses.controller';

@Module({
  imports: [DatabaseModule, AuthModule],
  providers: [CoursesService, CoursesRepository],
  controllers: [PublicCoursesController, AdminCoursesController],
  exports: [CoursesService, CoursesRepository],
})
export class CoursesModule {}
