import { Controller, Get, Post, Patch, Delete, Body, Param, Query, HttpCode, UseGuards, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Multer } from 'multer';
import { VacanciesService } from './vacancies.service';
import { CreateVacancyDto, UpdateVacancyDto, QueryVacancyDto, VacancyWithCategory, PaginatedVacancyResponse } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@Controller('v1/admin/vacancies')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminVacanciesController {
  constructor(private service: VacanciesService) {}

  @Get()
  @HttpCode(200)
  async findAll(@Query() query: QueryVacancyDto): Promise<{ success: boolean; message: string; data: PaginatedVacancyResponse }> {
    const data = await this.service.findAll(query);
    return {
      success: true,
      message: 'Vacancies retrieved successfully',
      data,
    };
  }

  @Get('internships')
  @HttpCode(200)
  async findInternships(@Query() query: QueryVacancyDto): Promise<{ success: boolean; message: string; data: PaginatedVacancyResponse }> {
    const internshipQuery = { ...query, type: 'Internship' };
    const data = await this.service.findAll(internshipQuery);
    return {
      success: true,
      message: 'Internships retrieved successfully',
      data,
    };
  }

  @Get(':id')
  @HttpCode(200)
  async findById(@Param('id') id: string): Promise<{ success: boolean; message: string; data: VacancyWithCategory }> {
    const data = await this.service.findById(id);
    return {
      success: true,
      message: 'Vacancy retrieved successfully',
      data,
    };
  }

  @Post()
  @HttpCode(201)
  async create(@Body() dto: CreateVacancyDto): Promise<{ success: boolean; message: string; data: VacancyWithCategory }> {
    const data = await this.service.create(dto);
    return {
      success: true,
      message: 'Vacancy created successfully',
      data,
    };
  }

  @Patch(':id')
  @HttpCode(200)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateVacancyDto,
  ): Promise<{ success: boolean; message: string; data: VacancyWithCategory }> {
    const data = await this.service.update(id, dto);
    return {
      success: true,
      message: 'Vacancy updated successfully',
      data,
    };
  }

  @Patch(':id/publish')
  @HttpCode(200)
  async publish(@Param('id') id: string): Promise<{ success: boolean; message: string; data: VacancyWithCategory }> {
    const data = await this.service.publish(id);
    return {
      success: true,
      message: 'Vacancy published successfully',
      data,
    };
  }

  @Patch(':id/close')
  @HttpCode(200)
  async close(@Param('id') id: string): Promise<{ success: boolean; message: string; data: VacancyWithCategory }> {
    const data = await this.service.close(id);
    return {
      success: true,
      message: 'Vacancy closed successfully',
      data,
    };
  }

  @Delete(':id')
  @HttpCode(200)
  async delete(@Param('id') id: string): Promise<{ success: boolean; message: string }> {
    await this.service.delete(id);
    return {
      success: true,
      message: 'Vacancy deleted successfully',
    };
  }

  @Post('bulk-import')
  @UseInterceptors(FileInterceptor('file'))
  @HttpCode(201)
  async bulkImport(@UploadedFile() file: Multer.File): Promise<any> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const result = await this.service.bulkImport(file);
    return {
      success: true,
      statusCode: 201,
      message: 'Bulk import successful',
      data: result,
    };
  }

  @Post('internships/bulk-import')
  @UseInterceptors(FileInterceptor('file'))
  @HttpCode(201)
  async bulkImportInternships(@UploadedFile() file: Multer.File): Promise<any> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const result = await this.service.bulkImportInternships(file);
    return {
      success: true,
      statusCode: 201,
      message: 'Bulk import successful',
      data: result,
    };
  }
}
