import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { UpdateConsultationStatusDto } from './dto/update-consultation-status.dto';

@Injectable()
export class ConsultationsService {
  constructor(private readonly db: DatabaseService) {}

  create(userId: string, dto: CreateConsultationDto) {
    return this.db.consultancyRequest.create({
      data: {
        userId,
        subject: dto.subject,
        description: dto.description,
        contactPhone: dto.contactPhone,
        preferredDate: dto.preferredDate ? new Date(dto.preferredDate) : undefined,
        attachmentUrl: dto.attachmentUrl,
      },
    });
  }

  findMine(userId: string) {
    return this.db.consultancyRequest.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }

  findAll() {
    return this.db.consultancyRequest.findMany({ include: { user: { select: { id: true, fullName: true, email: true } } }, orderBy: { createdAt: 'desc' } });
  }

  async updateStatus(id: string, dto: UpdateConsultationStatusDto) {
    const consultation = await this.db.consultancyRequest.findUnique({ where: { id } });
    if (!consultation) throw new NotFoundException('Consultation not found.');
    return this.db.consultancyRequest.update({
      where: { id },
      data: {
        status: dto.status,
        meetingNotes: dto.meetingNotes,
        scheduledAt: dto.status === 'in_progress' ? new Date() : undefined,
      },
    });
  }
}