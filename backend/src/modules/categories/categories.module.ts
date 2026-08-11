import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { CategoriesRepository } from './categories.repository';
import { CategoriesService } from './categories.service';
import { CategoriesController } from './categories.controller';
import { CategoriesAdminController } from './categories-admin.controller';

@Module({
    imports: [DatabaseModule, AuditLogsModule],
    providers: [CategoriesRepository, CategoriesService],
    controllers: [CategoriesController, CategoriesAdminController],
    exports: [CategoriesService],
})
export class CategoriesModule {}