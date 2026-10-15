import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { UpdateConsultationStatusDto } from './dto/update-consultation-status.dto';
import * as bcrypt from 'bcrypt';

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

  findAllPublic() {
    return this.db.consultancyRequest.findMany({ 
      include: { user: { select: { id: true, fullName: true } } }, // Exclude email for public
      orderBy: { createdAt: 'desc' } 
    }).then(requests => requests.map(req => ({
      id: req.id,
      title: req.subject,
      category: this.mapStatusToCategory(req.status),
      duration: '60 minutes',
      description: req.description,
      consultant: req.user?.fullName || 'gCODE Hub Advisory Team',
      status: req.status,
      preferredDate: req.preferredDate,
      scheduledAt: req.scheduledAt,
      createdAt: req.createdAt
    })));
  }

  async findByIdPublic(id: string) {
    const req = await this.db.consultancyRequest.findUnique({ 
      where: { id },
      include: { user: { select: { id: true, fullName: true } } } // Exclude email for public
    });
    
    if (!req) return null;
    
    return {
      id: req.id,
      title: req.subject,
      category: this.mapStatusToCategory(req.status),
      duration: '60 minutes',
      description: req.description,
      consultant: req.user?.fullName || 'gCODE Hub Advisory Team',
      status: req.status,
      preferredDate: req.preferredDate,
      scheduledAt: req.scheduledAt,
      createdAt: req.createdAt
    };
  }

  private mapStatusToCategory(status: string): string {
    const statusMap: Record<string, string> = {
      'new': 'General',
      'contacted': 'Strategy',
      'in_progress': 'Technology',
      'closed_won': 'Business',
      'closed_lost': 'General'
    };
    return statusMap[status] || 'General';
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

  async createFromBooking(consultationId: string, userId: string | null, bookingData: any) {
    let resolvedUserId = userId;
    if (!resolvedUserId && bookingData.email) {
      const email = String(bookingData.email).toLowerCase().trim();
      let user = await this.db.user.findUnique({ where: { email } });
      if (!user) {
        let role = await this.db.role.findFirst({ where: { name: 'learner' } });
        if (!role) role = await this.db.role.findFirst();
        const hashedPassword = await bcrypt.hash(`Client-${Date.now()}`, 10);
        user = await this.db.user.create({
          data: {
            email,
            fullName: bookingData.name || email.split('@')[0],
            passwordHash: hashedPassword,
            roleId: role ? role.id : 1,
            status: 'active',
            emailVerified: true,
          },
        });
      }
      resolvedUserId = user.id;
    }

    let scheduledAt: Date | undefined = undefined;
    if (bookingData.date && bookingData.time) {
      const combined = new Date(`${bookingData.date} ${bookingData.time}`);
      if (!isNaN(combined.getTime())) {
        scheduledAt = combined;
      } else {
        const isoTry = new Date(`${bookingData.date}T${bookingData.time}`);
        if (!isNaN(isoTry.getTime())) scheduledAt = isoTry;
      }
    }

    let preferredDate: Date | undefined = undefined;
    if (bookingData.date) {
      const pd = new Date(bookingData.date);
      if (!isNaN(pd.getTime())) preferredDate = pd;
    }

    return this.db.consultancyRequest.create({
      data: {
        userId: resolvedUserId || null,
        subject: bookingData.consultationTitle || 'Consultation Booking',
        description: bookingData.message || 'Consultation request via public booking',
        contactPhone: bookingData.phone || '',
        preferredDate,
        scheduledAt,
        status: 'new',
      },
    });
  }
}