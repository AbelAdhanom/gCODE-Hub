import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateServiceOfferingDto, UpdateServiceOfferingDto, QueryServiceOfferingsDto } from './dto';
import { ServiceOffering } from '@prisma/client';

@Injectable()
export class ServiceOfferingsRepository {
  constructor(private prisma: DatabaseService) {}

  async create(dto: CreateServiceOfferingDto): Promise<ServiceOffering> {
    const slug = dto.slug || this.generateSlug(dto.name);

    return this.prisma.serviceOffering.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        iconUrl: dto.iconUrl,
        categoryId: dto.categoryId,
        tags: dto.tags || [],
        isPublished: dto.isPublished ?? false,
        isArchived: dto.isArchived ?? false,
        sortOrder: 0,
      },
    });
  }

  async findAll(query: QueryServiceOfferingsDto) {
    const {
      search,
      categoryId,
      tags,
      tag,
      isPublished,
      isArchived,
      sortBy = 'sortOrder',
      sortOrder = 'asc',
      page = 1,
      limit = 10,
    } = query;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (isPublished !== undefined) {
      where.isPublished = isPublished;
    }

    if (isArchived !== undefined) {
      where.isArchived = isArchived;
    }

    // Handle tags filtering
    if (tag || (tags && tags.length > 0)) {
      const tagsToFilter = tags || (tag ? [tag] : []);
      if (tagsToFilter.length > 0) {
        where.tags = {
          hasSome: tagsToFilter,
        };
      }
    }

    // Map sortBy to actual field names
    let orderBy: any = {};
    if (sortBy === 'name' || sortBy === 'createdAt') {
      orderBy[sortBy] = sortOrder;
    } else {
      orderBy.sortOrder = 'asc';
      orderBy.createdAt = 'desc';
    }

    const skip = (page - 1) * limit;

    const [services, total] = await Promise.all([
      this.prisma.serviceOffering.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.serviceOffering.count({ where }),
    ]);

    return {
      data: services,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<ServiceOffering | null> {
    return this.prisma.serviceOffering.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });
  }

  async findBySlug(slug: string): Promise<ServiceOffering | null> {
    return this.prisma.serviceOffering.findUnique({
      where: { slug },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });
  }

  async findPublished(query: QueryServiceOfferingsDto) {
    return this.findAll({
      ...query,
      isPublished: true,
      isArchived: false,
    });
  }

  async update(id: string, dto: UpdateServiceOfferingDto): Promise<ServiceOffering> {
    const data: any = {};

    if (dto.name !== undefined) data.name = dto.name;
    if (dto.slug !== undefined) data.slug = dto.slug;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.iconUrl !== undefined) data.iconUrl = dto.iconUrl;
    if (dto.categoryId !== undefined) data.categoryId = dto.categoryId;
    if (dto.tags !== undefined) data.tags = dto.tags;
    if (dto.isPublished !== undefined) data.isPublished = dto.isPublished;
    if (dto.isArchived !== undefined) data.isArchived = dto.isArchived;

    return this.prisma.serviceOffering.update({
      where: { id },
      data,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });
  }

  async archive(id: string): Promise<ServiceOffering> {
    return this.prisma.serviceOffering.update({
      where: { id },
      data: { isArchived: true, isPublished: false },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.serviceOffering.delete({
      where: { id },
    });
  }

  async getAvailableTags(): Promise<string[]> {
    const services = await this.prisma.serviceOffering.findMany({
      where: { isArchived: false },
      select: { tags: true },
    });

    const uniqueTags = new Set<string>();
    services.forEach(service => {
      service.tags.forEach(tag => uniqueTags.add(tag));
    });

    return Array.from(uniqueTags).sort();
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }
}
