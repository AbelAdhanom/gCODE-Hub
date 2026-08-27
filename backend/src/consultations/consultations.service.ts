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
        userId: dto.userId || userId, // Use provided userId or fall back to authenticated user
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

  async findMineById(userId: string, id: string) {
    return this.db.consultancyRequest.findFirst({ 
      where: { id, userId },
      include: { user: { select: { id: true, fullName: true, email: true } } }
    });
  }

  async updateMine(userId: string, id: string, dto: Partial<CreateConsultationDto>) {
    const consultation = await this.db.consultancyRequest.findFirst({ where: { id, userId } });
    if (!consultation) throw new NotFoundException('Consultation not found');
    
    return this.db.consultancyRequest.update({
      where: { id },
      data: {
        ...(dto.subject && { subject: dto.subject }),
        ...(dto.description && { description: dto.description }),
        ...(dto.contactPhone !== undefined && { contactPhone: dto.contactPhone }),
        ...(dto.preferredDate && { preferredDate: new Date(dto.preferredDate) }),
        ...(dto.attachmentUrl !== undefined && { attachmentUrl: dto.attachmentUrl }),
      },
    });
  }

  async deleteMine(userId: string, id: string) {
    const consultation = await this.db.consultancyRequest.findFirst({ where: { id, userId } });
    if (!consultation) return false;
    
    await this.db.consultancyRequest.delete({ where: { id } });
    return true;
  }

  findAll() {
    return this.db.consultancyRequest.findMany({ include: { user: { select: { id: true, fullName: true, email: true } } }, orderBy: { createdAt: 'desc' } });
  }

  async findById(id: string) {
    return this.db.consultancyRequest.findUnique({ 
      where: { id },
      include: { user: { select: { id: true, fullName: true, email: true } } }
    });
  }

  async update(id: string, dto: Partial<CreateConsultationDto>) {
    const consultation = await this.db.consultancyRequest.findUnique({ where: { id } });
    if (!consultation) throw new NotFoundException('Consultation not found');
    
    return this.db.consultancyRequest.update({
      where: { id },
      data: {
        ...(dto.subject && { subject: dto.subject }),
        ...(dto.description && { description: dto.description }),
        ...(dto.contactPhone !== undefined && { contactPhone: dto.contactPhone }),
        ...(dto.preferredDate && { preferredDate: new Date(dto.preferredDate) }),
        ...(dto.attachmentUrl !== undefined && { attachmentUrl: dto.attachmentUrl }),
      },
    });
  }

  async delete(id: string) {
    const consultation = await this.db.consultancyRequest.findUnique({ where: { id } });
    if (!consultation) return false;
    
    await this.db.consultancyRequest.delete({ where: { id } });
    return true;
  }

  async updateStatus(id: string, dto: UpdateConsultationStatusDto) {
    const consultation = await this.db.consultancyRequest.findUnique({ where: { id } });
    if (!consultation) throw new NotFoundException('Consultation not found.');
    return this.db.consultancyRequest.update({
      where: { id },
      data: {
        status: dto.status,
        meetingNotes: dto.meetingNotes,
        scheduledAt: (dto.status === 'in_progress' || dto.status === 'contacted') ? new Date() : undefined,
      },
    });
  }
}