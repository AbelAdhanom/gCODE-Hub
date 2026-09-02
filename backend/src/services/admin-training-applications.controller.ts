import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ServiceOfferingsService } from './services.service';
import { CreateTrainingApplicationDto, UpdateTrainingApplicationDto, UpdateTrainingApplicationStatusDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@Controller('v1/admin/training-applications')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminTrainingApplicationsController {
  constructor(private readonly servicesService: ServiceOfferingsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getTrainingApplications() {
    const applications = await this.servicesService.findAllTrainingApplications();
    return {
      success: true,
      message: 'Training applications retrieved successfully',
      data: applications,
    };
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getTrainingApplicationById(@Param('id') id: string) {
    const application = await this.servicesService.findTrainingApplicationById(id);
    return {
      success: true,
      message: 'Training application retrieved successfully',
      data: application,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createTrainingApplication(@Body() dto: CreateTrainingApplicationDto) {
    const application = await this.servicesService.createTrainingApplication(dto);
    return {
      success: true,
      message: 'Training application created successfully',
      data: application,
    };
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async updateTrainingApplication(@Param('id') id: string, @Body() dto: UpdateTrainingApplicationDto) {
    const application = await this.servicesService.updateTrainingApplication(id, dto);
    return {
      success: true,
      message: 'Training application updated successfully',
      data: application,
    };
  }

  @Patch('status')
  @HttpCode(HttpStatus.OK)
  async updateTrainingApplicationStatus(@Body() dto: UpdateTrainingApplicationStatusDto) {
    const application = await this.servicesService.updateTrainingApplicationStatus(dto.id, dto.status);
    return {
      success: true,
      message: 'Training application status updated successfully',
      data: application,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async deleteTrainingApplication(@Param('id') id: string) {
    await this.servicesService.deleteTrainingApplication(id);
    return {
      success: true,
      message: 'Training application deleted successfully',
    };
  }
}
