import { Body, Controller, Get, Patch, Post, Req, UseGuards, Param, HttpCode, NotFoundException, Delete } from '@nestjs/common';
import { ConsultationsService } from './consultations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { UpdateConsultationStatusDto } from './dto/update-consultation-status.dto';

@Controller('v1/consultations')
@UseGuards(JwtAuthGuard)
export class ConsultationsController {
  constructor(private readonly service: ConsultationsService) {}

  @Post()
  @HttpCode(201)
  create(@Req() request: any, @Body() dto: CreateConsultationDto) {
    return this.service.create(request.user.userId, dto);
  }

  @Post('admin')
  @UseGuards(AdminGuard)
  @HttpCode(201)
  createAdmin(@Body() dto: CreateConsultationDto) {
    return this.service.create(null, dto); // Use userId from DTO
  }

  @Get('mine')
  @HttpCode(200)
  findMine(@Req() request: any) { return this.service.findMine(request.user.userId); }

  @Get('mine/:id')
  @HttpCode(200)
  async findMineById(@Req() request: any, @Param('id') id: string) {
    const consultation = await this.service.findMineById(request.user.userId, id);
    if (!consultation) {
      throw new NotFoundException('Consultation not found');
    }
    return consultation;
  }

  @Patch('mine/:id')
  @HttpCode(200)
  async updateMine(@Req() request: any, @Param('id') id: string, @Body() dto: Partial<CreateConsultationDto>) {
    const consultation = await this.service.updateMine(request.user.userId, id, dto);
    if (!consultation) {
      throw new NotFoundException('Consultation not found');
    }
    return consultation;
  }

  @Delete('mine/:id')
  @HttpCode(200)
  async deleteMine(@Req() request: any, @Param('id') id: string) {
    const success = await this.service.deleteMine(request.user.userId, id);
    if (!success) {
      throw new NotFoundException('Consultation not found');
    }
    return { success: true, message: 'Consultation deleted successfully' };
  }

  @Get()
  @UseGuards(AdminGuard)
  @HttpCode(200)
  findAll() { return this.service.findAll(); }

  @Get(':id')
  @UseGuards(AdminGuard)
  @HttpCode(200)
  async findById(@Param('id') id: string) {
    const consultation = await this.service.findById(id);
    if (!consultation) {
      throw new NotFoundException('Consultation not found');
    }
    return consultation;
  }

  @Patch(':id')
  @UseGuards(AdminGuard)
  @HttpCode(200)
  async update(@Param('id') id: string, @Body() dto: Partial<CreateConsultationDto>) {
    const consultation = await this.service.update(id, dto);
    if (!consultation) {
      throw new NotFoundException('Consultation not found');
    }
    return consultation;
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  @HttpCode(200)
  async delete(@Param('id') id: string) {
    const success = await this.service.delete(id);
    if (!success) {
      throw new NotFoundException('Consultation not found');
    }
    return { success: true, message: 'Consultation deleted successfully' };
  }

  @Patch('status')
  @UseGuards(AdminGuard)
  @HttpCode(200)
  updateStatus(@Body() body: UpdateConsultationStatusDto) {
    return this.service.updateStatus(body.id, body);
  }
}