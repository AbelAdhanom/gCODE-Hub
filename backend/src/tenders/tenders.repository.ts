import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { TenderStatus } from '@prisma/client';

@Injectable()
export class TendersRepository {
  constructor(private readonly db: DatabaseService) {}

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 100) + '-' + Date.now();
  }

  async findAllPublished(params: any = {}) {
    const { search, page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const skip = (page - 1) * limit;

    const where: any = { status: TenderStatus.published };
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.db.tender.findMany({ where, skip, take: +limit, orderBy: { [sortBy]: sortOrder } }),
      this.db.tender.count({ where }),
    ]);

    return { data, total, page: +page, limit: +limit };
  }

  async findBySlug(slug: string) {
    return this.db.tender.findUnique({ where: { slug } });
  }

  async findAll(params: any = {}) {
    const { search, status, page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { referenceNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.db.tender.findMany({ where, skip, take: +limit, orderBy: { [sortBy]: sortOrder } }),
      this.db.tender.count({ where }),
    ]);

    return { data, total, page: +page, limit: +limit };
  }

  async findById(id: string) {
    return this.db.tender.findUnique({ where: { id } });
  }

  async create(data: any) {
    const slug = this.generateSlug(data.title);
    return this.db.tender.create({
      data: {
        ...data,
        slug,
        estimatedBudget: data.estimatedBudget ?? undefined,
        deadline: data.deadline ? new Date(data.deadline) : undefined,
      },
    });
  }

  async update(id: string, data: any) {
    return this.db.tender.update({
      where: { id },
      data: {
        ...data,
        estimatedBudget: data.estimatedBudget ?? undefined,
        deadline: data.deadline ? new Date(data.deadline) : undefined,
      },
    });
  }

  async publish(id: string) {
    return this.db.tender.update({ where: { id }, data: { status: TenderStatus.published } });
  }

  async close(id: string) {
    return this.db.tender.update({ where: { id }, data: { status: TenderStatus.closed } });
  }

  async delete(id: string) {
    return this.db.tender.delete({ where: { id } });
  }

  async count() {
    return this.db.tender.count();
  }

  async countPublished() {
    return this.db.tender.count({ where: { status: TenderStatus.published } });
  }
}
