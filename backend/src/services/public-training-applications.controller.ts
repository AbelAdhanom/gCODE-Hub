import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ServiceOfferingsService } from './services.service';
import { CreateTrainingApplicationDto } from './dto';

@Controller('v1/public/training-applications')
export class PublicTrainingApplicationsController {
  constructor(private readonly servicesService: ServiceOfferingsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createTrainingApplication(@Body() dto: CreateTrainingApplicationDto) {
    const application = await this.servicesService.createTrainingApplication(dto);
    return {
      success: true,
      message: 'Training application submitted successfully',
      data: application,
    };
  }
}
