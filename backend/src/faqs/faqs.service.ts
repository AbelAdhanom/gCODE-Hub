import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class FaqsService {
  constructor(private readonly db: DatabaseService) {}

  async create(data: { question: string; answer: string; category?: string; isPublished?: boolean; order?: number }) {
    return this.db.faq.create({
      data,
    });
  }

  async findAll(onlyPublished = true) {
    return this.db.faq.findMany({
      where: onlyPublished ? { isPublished: true } : undefined,
      orderBy: [{ category: 'asc' }, { order: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(id: string) {
    const faq = await this.db.faq.findUnique({ where: { id } });
    if (!faq) throw new NotFoundException('FAQ not found');
    return faq;
  }

  async update(id: string, data: { question?: string; answer?: string; category?: string; isPublished?: boolean; order?: number }) {
    await this.findOne(id);
    return this.db.faq.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.db.faq.delete({
      where: { id },
    });
  }
}
