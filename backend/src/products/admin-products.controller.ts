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
  Request,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Multer } from 'multer';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto, QueryProductsDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@Controller('v1/admin/products')
@UseGuards(JwtAuthGuard, AdminGuard)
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
  async create(@Body() dto: CreateProductDto, @Request() req) {
    const product = await this.productsService.create(dto, req.user.userId);
    return {
      success: true,
      message: 'Product created successfully',
      data: product,
    };
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(@Param('id') id: string, @Body() dto: UpdateProductDto, @Request() req) {
    const product = await this.productsService.update(id, dto, req.user.userId);
    return {
      success: true,
      message: 'Product updated successfully',
      data: product,
    };
  }

  @Patch(':id/archive')
  @HttpCode(HttpStatus.OK)
  async archive(@Param('id') id: string, @Request() req) {
    const product = await this.productsService.archive(id, req.user.userId);
    return {
      success: true,
      message: 'Product archived successfully',
      data: product,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id') id: string, @Request() req) {
    await this.productsService.delete(id, req.user.userId);
    return {
      success: true,
      message: 'Product deleted successfully',
    };
  }

  @Post('bulk-import')
  @UseInterceptors(FileInterceptor('file'))
  @HttpCode(201)
  async bulkImport(@UploadedFile() file: Multer.File): Promise<any> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const result = await this.productsService.bulkImport(file);
    return {
      success: true,
      statusCode: 201,
      message: 'Bulk import successful',
      data: result,
    };
  }
}