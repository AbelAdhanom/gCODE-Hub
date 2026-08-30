import { Controller, Get, Param, HttpCode, NotFoundException } from '@nestjs/common';
import { ConsultationsService } from './consultations.service';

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
}