import { Module } from '@nestjs/common';
import { CoursesController, AdminCoursesController } from './courses.controller';
import { CoursesService } from './courses.service';
import { CoursesRepository } from './courses.repository';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
    imports: [AuditLogsModule],
    controllers: [CoursesController, AdminCoursesController],
    providers: [CoursesService, CoursesRepository],
    exports: [CoursesService],
})
export class CoursesModule {}
