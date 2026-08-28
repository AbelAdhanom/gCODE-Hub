import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto, QueryCategoriesDto, ReorderCategoriesDto, UpdateCategoryDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@Controller('v1/admin/categories')
@UseGuards(JwtAuthGuard, AdminGuard)
export class CategoriesController {
  constructor(private readonly service: CategoriesService) {}
  @Get() findAll(@Query() query: QueryCategoriesDto) { return this.service.findAll(query); }
  @Post() @HttpCode(HttpStatus.CREATED) create(@Body() dto: CreateCategoryDto) { return this.service.create(dto); }
  @Patch('reorder') reorder(@Body() dto: ReorderCategoriesDto) { return this.service.reorder(dto); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) { return this.service.update(id, dto); }
  @Delete(':id') @HttpCode(HttpStatus.NO_CONTENT) remove(@Param('id') id: string) { return this.service.remove(id); }
}
