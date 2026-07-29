import { Module } from '@nestjs/common';
import { CmsController, AdminCmsController } from './cms.controller';
import { CmsService } from './cms.service';
import { CmsRepository } from './cms.repository';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
    imports: [AuditLogsModule],
    controllers: [CmsController, AdminCmsController],
    providers: [CmsService, CmsRepository],
    exports: [CmsService],
})
export class CmsModule {}
