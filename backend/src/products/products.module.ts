import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsRepository } from './products.repository';
import { PublicProductsController } from './public-products.controller';
import { AdminProductsController } from './admin-products.controller';
import { AdminInquiriesController } from './admin-inquiries.controller';
import { DatabaseModule } from '../database/database.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [DatabaseModule, NotificationsModule],
  controllers: [PublicProductsController, AdminProductsController, AdminInquiriesController],
  providers: [ProductsService, ProductsRepository],
  exports: [ProductsService],
})
export class ProductsModule {}
