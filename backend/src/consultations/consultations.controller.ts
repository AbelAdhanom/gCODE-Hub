import { Body, Controller, Get, Patch, Post, Req, UseGuards } from '@nestjs/common';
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
  create(@Req() request: any, @Body() dto: CreateConsultationDto) {
    return this.service.create(request.user.userId, dto);
  }

  @Get('mine')
  findMine(@Req() request: any) { return this.service.findMine(request.user.userId); }

  @Get()
  @UseGuards(AdminGuard)
  findAll() { return this.service.findAll(); }

  @Patch('status')
  @UseGuards(AdminGuard)
  updateStatus(@Body() body: UpdateConsultationStatusDto) {
    return this.service.updateStatus(body.id, body);
  }
}