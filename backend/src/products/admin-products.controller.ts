import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto, QueryProductsDto } from './dto';
// Note: Uncomment these when JwtAuthGuard and RolesGuard are implemented
// import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
// import { RolesGuard } from '../common/guards/roles.guard';
// import { Roles } from '../common/decorators/roles.decorator';
// import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('v1/admin/products')
// @UseGuards(JwtAuthGuard, RolesGuard)
// @Roles('admin', 'staff')
export class AdminProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() query: QueryProductsDto) {
    return this.productsService.findAll(query);
  }
  @Patch('reorder') async reorder(@Body() body: { items: Array<{ id: string; sortOrder: number }> }) { await this.productsService.reorder(body.items); return { success: true }; }
  @Patch(':id/publish') async publish(@Param('id') id: string, @Body() body: { isPublished: boolean }) { return this.productsService.setPublished(id, body.isPublished); }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findById(@Param('id') id: string) {
    const product = await this.productsService.findById(id);
    return {
      success: true,
      message: 'Product retrieved successfully',
      data: product,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateProductDto) {
    // @CurrentUser() user: any
    // const product = await this.productsService.create(dto, user.id);
    const product = await this.productsService.create(dto, 'temp-user-id');
    return {
      success: true,
      message: 'Product created successfully',
      data: product,
    };
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    // @CurrentUser() user: any
    // const product = await this.productsService.update(id, dto, user.id);
    const product = await this.productsService.update(id, dto, 'temp-user-id');
    return {
      success: true,
      message: 'Product updated successfully',
      data: product,
    };
  }

  @Patch(':id/archive')
  @HttpCode(HttpStatus.OK)
  async archive(@Param('id') id: string) {
    // @CurrentUser() user: any
    // const product = await this.productsService.archive(id, user.id);
    const product = await this.productsService.archive(id, 'temp-user-id');
    return {
      success: true,
      message: 'Product archived successfully',
      data: product,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id') id: string) {
    // @CurrentUser() user: any
    // await this.productsService.delete(id, user.id);
    await this.productsService.delete(id, 'temp-user-id');
    return {
      success: true,
      message: 'Product deleted successfully',
    };
  }
}
