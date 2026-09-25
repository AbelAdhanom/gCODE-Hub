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
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Multer } from 'multer';
import { ServiceOfferingsService } from './services.service';
import { CreateServiceOfferingDto, UpdateServiceOfferingDto, QueryServiceOfferingsDto, CreateTrainingApplicationDto, UpdateTrainingApplicationDto, UpdateTrainingApplicationStatusDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@Controller('v1/admin/services')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminServiceOfferingsController {
  constructor(private readonly servicesService: ServiceOfferingsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() query: QueryServiceOfferingsDto) {
    return this.servicesService.findAll(query);
  }
  @Patch('reorder') async reorder(@Body() body: { items: Array<{ id: string; sortOrder: number }> }) { await this.servicesService.reorder(body.items); return { success: true }; }
  @Patch(':id/publish') async publish(@Param('id') id: string, @Body() body: { isPublished: boolean }) { return this.servicesService.setPublished(id, body.isPublished); }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findById(@Param('id') id: string) {
    const service = await this.servicesService.findById(id);
    return {
      success: true,
      message: 'Service offering retrieved successfully',
      data: service,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateServiceOfferingDto) {
    const service = await this.servicesService.create(dto, 'admin');
    return {
      success: true,
      message: 'Service offering created successfully',
      data: service,
    };
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(@Param('id') id: string, @Body() dto: UpdateServiceOfferingDto) {
    const service = await this.servicesService.update(id, dto, 'admin');
    return {
      success: true,
      message: 'Service offering updated successfully',
      data: service,
    };
  }

  @Patch(':id/archive')
  @HttpCode(HttpStatus.OK)
  async archive(@Param('id') id: string) {
    const service = await this.servicesService.archive(id, 'admin');
    return {
      success: true,
      message: 'Service offering archived successfully',
      data: service,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id') id: string) {
    await this.servicesService.delete(id, 'admin');
    return {
      success: true,
      message: 'Service offering deleted successfully',
    };
  }

  @Post('bulk-import')
  @UseInterceptors(FileInterceptor('file'))
  @HttpCode(201)
  async bulkImport(@UploadedFile() file: Multer.File): Promise<any> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const result = await this.servicesService.bulkImport(file);
    return {
      success: true,
      statusCode: 201,
      message: 'Bulk import successful',
      data: result,
    };
  }
}
