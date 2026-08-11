import { Module } from '@nestjs/common';
import { PublicProductsController, AdminProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { ProductsRepository } from './products.repository';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
    imports: [AuditLogsModule],
    controllers: [PublicProductsController, AdminProductsController],
    providers: [ProductsService, ProductsRepository],
    exports: [ProductsService],
})
export class ProductsModule {}
