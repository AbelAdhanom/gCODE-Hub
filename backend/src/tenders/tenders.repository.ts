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

  private async autoCloseExpiredTenders(): Promise<void> {
    try {
      await this.db.tender.updateMany({
        where: {
          status: TenderStatus.published,
          deadline: {
            lt: new Date(),
          },
        },
        data: {
          status: TenderStatus.closed,
        },
      });
    } catch (e) {
      // Best-effort auto-close
    }
  }

  async findAllPublished(params: any = {}) {
    await this.autoCloseExpiredTenders();
    const { search, page = 1, limit = 20, sortBy = 'deadline', sortOrder = 'asc' } = params;
    const skip = (page - 1) * limit;

    const where: any = { status: TenderStatus.published };
    if (search) {
      where.OR = [
        { title: { contains: search} },
        { description: { contains: search} },
      ];
    }

    const [data, total] = await Promise.all([
      this.db.tender.findMany({ where, skip, take: +limit, orderBy: { [sortBy]: sortOrder } }),
      this.db.tender.count({ where }),
    ]);

    return { data, total, page: +page, limit: +limit };
  }

  async findBySlug(slug: string) {
    await this.autoCloseExpiredTenders();
    return this.db.tender.findUnique({ where: { slug } });
  }

  async findAll(params: any = {}) {
    await this.autoCloseExpiredTenders();
    const { search, status, page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { title: { contains: search} },
        { description: { contains: search} },
        { referenceNumber: { contains: search} },
      ];
    }

    const [data, total] = await Promise.all([
      this.db.tender.findMany({ where, skip, take: +limit, orderBy: { [sortBy]: sortOrder } }),
      this.db.tender.count({ where }),
    ]);

    return { data, total, page: +page, limit: +limit };
  }

  async findById(id: string) {
    await this.autoCloseExpiredTenders();
    return this.db.tender.findUnique({ where: { id } });
  }

  async create(data: any) {
    const slug = this.generateSlug(data.title);
    
    // Map form fields to Prisma fields
    const prismaData: any = {
      title: data.title,
      description: data.description,
      rfpUrl: data.rfpUrl,
      currency: data.currency || 'ETB',
      referenceNumber: data.referenceNumber,
      status: data.status || TenderStatus.draft,
      slug,
      deadline: data.deadline ? new Date(data.deadline) : undefined,
    };

    // Map requirements to requiredDocuments
    if (data.requirements && Array.isArray(data.requirements)) {
      prismaData.requiredDocuments = data.requirements;
    }

    // Map documents to legalDocuments
    if (data.documents && Array.isArray(data.documents)) {
      prismaData.legalDocuments = data.documents;
    }

    // Map budget to estimatedBudget
    if (data.budget) {
      const budgetNum = parseFloat(data.budget.toString().replace(/,/g, ''));
      if (!isNaN(budgetNum)) {
        prismaData.estimatedBudget = budgetNum;
      }
    }

    // Map category to categoryId (for now, just store category name; in future could link to actual categories)
    // if (data.category) {
    //   prismaData.category = data.category;
    // }

    return this.db.tender.create({
      data: prismaData,
    });
  }

  async update(id: string, data: any) {
    // Map form fields to Prisma fields
    const prismaData: any = {};

    if (data.title !== undefined) prismaData.title = data.title;
    if (data.description !== undefined) prismaData.description = data.description;
    if (data.rfpUrl !== undefined) prismaData.rfpUrl = data.rfpUrl;
    if (data.currency !== undefined) prismaData.currency = data.currency;
    if (data.referenceNumber !== undefined) prismaData.referenceNumber = data.referenceNumber;
    if (data.status !== undefined) prismaData.status = data.status;
    if (data.deadline !== undefined) {
      prismaData.deadline = data.deadline ? new Date(data.deadline) : undefined;
    }

    // Map requirements to requiredDocuments
    if (data.requirements !== undefined && Array.isArray(data.requirements)) {
      prismaData.requiredDocuments = data.requirements;
    }

    // Map documents to legalDocuments
    if (data.documents !== undefined && Array.isArray(data.documents)) {
      prismaData.legalDocuments = data.documents;
    }

    // Map budget to estimatedBudget
    if (data.budget !== undefined) {
      const budgetNum = parseFloat(data.budget.toString().replace(/,/g, ''));
      if (!isNaN(budgetNum)) {
        prismaData.estimatedBudget = budgetNum;
      }
    }

    return this.db.tender.update({
      where: { id },
      data: prismaData,
    });
  }

  async publish(id: string) {
    return this.db.tender.update({ where: { id }, data: { status: TenderStatus.published } });
  }

  async close(id: string) {
    return this.db.tender.update({ where: { id }, data: { status: TenderStatus.closed } });
  }

  async award(id: string, data: { userId?: string; winnerName?: string; awardedAt?: string }) {
    const prismaData: any = {
      status: TenderStatus.awarded,
      awardedAt: data.awardedAt ? new Date(data.awardedAt) : new Date(),
    };

    if (data.userId) {
      prismaData.awardedToUserId = data.userId;
    }

    if (data.winnerName) {
      prismaData.winnerName = data.winnerName;
    }

    return this.db.tender.update({
      where: { id },
      data: prismaData,
    });
  }

  async delete(id: string) {
    return this.db.$transaction(async (tx) => {
      await tx.tenderProposal.deleteMany({ where: { tenderId: id } });
      return tx.tender.delete({ where: { id } });
    });
  }

  async deleteMany(ids: string[]) {
    if (!ids || ids.length === 0) return { count: 0 };
    return this.db.$transaction(async (tx) => {
      await tx.tenderProposal.deleteMany({
        where: { tenderId: { in: ids } },
      });
      return tx.tender.deleteMany({
        where: { id: { in: ids } },
      });
    });
  }

  async count() {
    return this.db.tender.count();
  }

  async countPublished() {
    return this.db.tender.count({ where: { status: TenderStatus.published } });
  }
}
