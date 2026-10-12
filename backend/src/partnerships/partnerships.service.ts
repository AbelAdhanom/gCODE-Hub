import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PartnershipStatus } from '@prisma/client';

@Injectable()
export class PartnershipsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(data: any, userId?: string) {
    const partnership = await this.db.partnership.create({
      data: {
        ...data,
        userId,
      },
    });

    // Notify admins about new partnership request
    // await this.notificationsService.notifyAdminNewPartnership(partnership.id);

    return partnership;
  }

  async findAll(query: any) {
    const { status, search, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const where: any = {};
    
    if (status && status !== 'all') {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { organizationName: { contains: search, mode: 'insensitive' } },
        { contactName: { contains: search, mode: 'insensitive' } },
        { contactEmail: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.db.partnership.findMany({
        where,
        skip: Number(skip),
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
      }),
      this.db.partnership.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page: Number(page),
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const partnership = await this.db.partnership.findUnique({
      where: { id },
    });
    if (!partnership) {
      throw new NotFoundException(`Partnership with ID ${id} not found`);
    }
    return partnership;
  }

  async update(id: string, data: any) {
    await this.findById(id); // verify exists
    return this.db.partnership.update({
      where: { id },
      data,
    });
  }

  async updateStatus(id: string, status: PartnershipStatus) {
    const partnership = await this.findById(id);
    const updated = await this.db.partnership.update({
      where: { id },
      data: { status },
    });

    // If status changed to active, we could notify the user if they exist
    if (status === 'active' && partnership.userId) {
      // notify user
    }

    return updated;
  }

  async delete(id: string) {
    await this.findById(id);
    return this.db.partnership.delete({
      where: { id },
    });
  }
}
