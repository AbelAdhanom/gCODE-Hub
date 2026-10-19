import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class CommunicationsService {
  constructor(private readonly db: DatabaseService) {}

  async createTicket(userId: string | null, data: { subject: string; message: string; category?: string }) {
    const ticket = await this.db.supportTicket.create({
      data: {
        userId,
        subject: data.subject,
        category: data.category || 'General',
        messages: {
          create: {
            senderId: userId,
            message: data.message,
          },
        },
      },
      include: {
        messages: true,
      },
    });
    return ticket;
  }

  async findAllAdmin() {
    return this.db.supportTicket.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, email: true, fullName: true, profile: { select: { firstName: true, lastName: true } } } },
      },
    });
  }

  async findOneAdmin(id: string) {
    const ticket = await this.db.supportTicket.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, fullName: true, profile: { select: { firstName: true, lastName: true } } } },
        messages: {
          orderBy: { createdAt: 'asc' },
          include: {
            sender: { select: { id: true, email: true, fullName: true, roleId: true } },
          },
        },
      },
    });
    if (!ticket) throw new NotFoundException('Support ticket not found');
    return ticket;
  }

  async replyAdmin(ticketId: string, adminId: string, message: string) {
    await this.findOneAdmin(ticketId); // ensure it exists
    
    // Create the message
    await this.db.ticketMessage.create({
      data: {
        ticketId,
        senderId: adminId,
        message,
      },
    });

    // Update ticket status to in_progress or answered if needed
    // In our enums we have open, in_progress, closed, etc. Let's just update the timestamp
    return this.db.supportTicket.update({
      where: { id: ticketId },
      data: {
        status: 'in_progress', // Assuming 'in_progress' exists in enum, or we can just leave it
      },
    });
  }

  async updateStatus(ticketId: string, status: any) {
    return this.db.supportTicket.update({
      where: { id: ticketId },
      data: { status },
    });
  }

  async findAllUser(userId: string) {
    return this.db.supportTicket.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1, // Get latest message
        }
      }
    });
  }

  async findOneUser(id: string, userId: string) {
    const ticket = await this.db.supportTicket.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          include: {
            sender: { select: { id: true, email: true, fullName: true, roleId: true } },
          },
        },
      },
    });
    if (!ticket || ticket.userId !== userId) throw new NotFoundException('Support ticket not found');
    return ticket;
  }

  async replyUser(ticketId: string, userId: string, message: string) {
    await this.findOneUser(ticketId, userId); // ensure it exists and belongs to user
    
    await this.db.ticketMessage.create({
      data: {
        ticketId,
        senderId: userId,
        message,
      },
    });

    return this.db.supportTicket.update({
      where: { id: ticketId },
      data: {
        status: 'open', // Reopen if they reply
      },
    });
  }

  async removeAdmin(id: string) {
    const ticket = await this.db.supportTicket.findUnique({ where: { id } });
    if (!ticket) throw new NotFoundException('Support ticket not found');
    await this.db.ticketMessage.deleteMany({ where: { ticketId: id } });
    return this.db.supportTicket.delete({ where: { id } });
  }

  async removeManyAdmin(ids: string[]) {
    if (!ids || ids.length === 0) return { count: 0 };
    await this.db.ticketMessage.deleteMany({
      where: { ticketId: { in: ids } },
    });
    return this.db.supportTicket.deleteMany({
      where: { id: { in: ids } },
    });
  }
}
