import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class CoursesRepository {
  constructor(private readonly db: DatabaseService) {}

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 100) + '-' + Date.now();
  }

  async findAllPublished(params: any = {}) {
    const { search, category, page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const skip = (page - 1) * limit;

    // GCH-151: Filter by public visibility
    const where: any = { 
      isPublished: true,
      isVisiblePublic: true, // Only show publicly visible courses
    };
    if (category) where.category = { contains: category, mode: 'insensitive' };
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.db.course.findMany({
        where,
        skip,
        take: +limit,
        orderBy: { [sortBy]: sortOrder },
        include: { trainer: { include: { user: { select: { fullName: true, email: true } } } } },
      }),
      this.db.course.count({ where }),
    ]);

    return { data, total, page: +page, limit: +limit };
  }

  async findBySlug(slug: string) {
    return this.db.course.findUnique({
      where: { slug },
      include: {
        trainer: { include: { user: { select: { fullName: true, email: true } } } },
        _count: { select: { enrollments: true, reviews: true } },
      },
    });
  }

  async findAll(params: any = {}) {
    const { search, isPublished, page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (isPublished !== undefined) where.isPublished = isPublished === 'true';
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.db.course.findMany({
        where,
        skip,
        take: +limit,
        orderBy: { [sortBy]: sortOrder },
        include: { _count: { select: { enrollments: true } } },
      }),
      this.db.course.count({ where }),
    ]);

    return { data, total, page: +page, limit: +limit };
  }

  async findById(id: string) {
    return this.db.course.findUnique({
      where: { id },
      include: { _count: { select: { enrollments: true } } },
    });
  }

  async create(data: any) {
    const slug = this.generateSlug(data.title);
    return this.db.course.create({
      data: {
        ...data,
        slug,
        price: data.price ?? undefined,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
      },
    });
  }

  async update(id: string, data: any) {
    return this.db.course.update({
      where: { id },
      data: {
        ...data,
        price: data.price ?? undefined,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
      },
    });
  }

  async delete(id: string) {
    return this.db.course.delete({ where: { id } });
  }

  async count() {
    return this.db.course.count();
  }

  async countPublished() {
    return this.db.course.count({ where: { isPublished: true } });
  }
}
