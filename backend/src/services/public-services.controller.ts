import { Controller, Get, Query, Param, HttpCode, HttpStatus, Post, Body, UseGuards, Req } from '@nestjs/common';
import { ServiceOfferingsService } from './services.service';
import { QueryServiceOfferingsDto, CreateConsultancyApplicationDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('v1/public/services')
export class PublicServiceOfferingsController {
  constructor(private readonly servicesService: ServiceOfferingsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() query: QueryServiceOfferingsDto) {
    return this.servicesService.findPublished(query);
  }

  @Get('tags')
  @HttpCode(HttpStatus.OK)
  async getAvailableTags() {
    const tags = await this.servicesService.getAvailableTags();
    return {
      success: true,
      message: 'Available tags retrieved successfully',
      data: tags,
    };
  }

  @Get(':slug')
  @HttpCode(HttpStatus.OK)
  async findBySlug(@Param('slug') slug: string) {
    const service = await this.servicesService.findBySlug(slug);
    return {
      success: true,
      message: 'Service offering retrieved successfully',
      data: service,
    };
  }

  @Post('consultancy-applications')
  @HttpCode(HttpStatus.CREATED)
  async createConsultancyApplication(@Body() dto: CreateConsultancyApplicationDto) {
    const application = await this.servicesService.createConsultancyApplication(dto);
    return {
      success: true,
      message: 'Consultancy application submitted successfully',
      data: application,
    };
  }
}
