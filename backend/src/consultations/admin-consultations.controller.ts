import { Body, Controller, Get, Patch, Post, Param, HttpCode, UseGuards, Delete } from '@nestjs/common';
import { ConsultationsService } from './consultations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { UpdateConsultationStatusDto } from './dto/update-consultation-status.dto';

@Controller('v1/admin/consultations')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminConsultationsController {
  constructor(private readonly service: ConsultationsService) {}

  @Get()
  @HttpCode(200)
  findAll() { return this.service.findAll(); }

  @Get(':id')
  @HttpCode(200)
  async findById(@Param('id') id: string) {
    const consultation = await this.service.findById(id);
    if (!consultation) {
      throw new Error('Consultation not found');
    }
    return consultation;
  }

  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateConsultationDto) {
    return this.service.create(null, dto); // Use userId from DTO
  }

  @Patch(':id')
  @HttpCode(200)
  async update(@Param('id') id: string, @Body() dto: Partial<CreateConsultationDto>) {
    const consultation = await this.service.update(id, dto);
    if (!consultation) {
      throw new Error('Consultation not found');
    }
    return consultation;
  }

  @Delete(':id')
  @HttpCode(200)
  async delete(@Param('id') id: string) {
    const success = await this.service.delete(id);
    if (!success) {
      throw new Error('Consultation not found');
    }
    return { success: true, message: 'Consultation deleted successfully' };
  }

  @Patch('status')
  @HttpCode(200)
  updateStatus(@Body() body: UpdateConsultationStatusDto) {
    return this.service.updateStatus(body.id, body);
  }
}
