import { Controller, Get, Post, Param, Body, HttpCode, NotFoundException, UseGuards, Req } from '@nestjs/common';
import { ConsultationsService } from './consultations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('v1/public/consultations')
export class PublicConsultationsController {
  constructor(private readonly service: ConsultationsService) {}

  @Get()
  @HttpCode(200)
  findAll() {
    return this.service.findAllPublic();
  }

  @Get(':id')
  @HttpCode(200)
  async findById(@Param('id') id: string) {
    const consultation = await this.service.findByIdPublic(id);
    if (!consultation) {
      throw new NotFoundException('Consultation not found');
    }
    return consultation;
  }

  @Post(':id/bookings')
  @UseGuards(JwtAuthGuard)
  @HttpCode(201)
  async bookConsultation(@Req() request: any, @Param('id') id: string, @Body() body: any) {
    // Create a new consultation request based on the public consultation
    const consultation = await this.service.findByIdPublic(id);
    if (!consultation) {
      throw new NotFoundException('Consultation not found');
    }

    // Create a new consultancy request from the booking
    return this.service.createFromBooking(id, request.user.userId, body);
  }
}