import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateServiceOfferingDto, UpdateServiceOfferingDto, QueryServiceOfferingsDto, CreateTrainingApplicationDto, UpdateTrainingApplicationDto, CreateConsultancyApplicationDto } from './dto';
import { ServiceOffering, TrainingApplication } from '@prisma/client';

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
        price: dto.price ? parseFloat(String(dto.price)) : null,
        currency: dto.currency || 'ETB',
        duration: dto.duration,
        targetAudience: dto.targetAudience,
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

    // Map sortBy to actual field names (Prisma requires array for multiple sort fields)
    let orderBy: Array<Record<string, 'asc' | 'desc'>>;
    if (sortBy === 'name' || sortBy === 'createdAt') {
      orderBy = [{ [sortBy]: sortOrder }];
    } else {
      orderBy = [{ sortOrder: 'asc' }, { createdAt: 'desc' }];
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
      data: services.map(service => ({
        ...service,
        price: service.price ? Number(service.price) : undefined,
      })),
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
    if (dto.price !== undefined) data.price = dto.price ? parseFloat(String(dto.price)) : null;
    if (dto.currency !== undefined) data.currency = dto.currency;
    if (dto.duration !== undefined) data.duration = dto.duration;
    if (dto.targetAudience !== undefined) data.targetAudience = dto.targetAudience;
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
  async setPublished(id: string, isPublished: boolean): Promise<ServiceOffering> { return this.prisma.serviceOffering.update({ where: { id }, data: { isPublished }, include: { category: { select: { id: true, name: true, slug: true } } } }); }
  async reorder(items: Array<{ id: string; sortOrder: number }>) { await this.prisma.$transaction(items.map(item => this.prisma.serviceOffering.update({ where: { id: item.id }, data: { sortOrder: item.sortOrder } }))); }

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

  // Training Applications
  async createTrainingApplication(dto: CreateTrainingApplicationDto): Promise<TrainingApplication> {
    const referenceNumber = this.generateReferenceNumber();
    
    return this.prisma.trainingApplication.create({
      data: {
        serviceId: dto.serviceId,
        userId: dto.userId,
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        organization: dto.organization,
        participantCount: dto.participantCount,
        preferredDates: dto.preferredDates,
        specialRequirements: dto.specialRequirements,
        message: dto.message,
        referenceNumber,
        status: 'new',
      },
      include: {
        service: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });
  }

  async findAllTrainingApplications(): Promise<TrainingApplication[]> {
    return this.prisma.trainingApplication.findMany({
      include: {
        service: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findTrainingApplicationById(id: string): Promise<TrainingApplication | null> {
    return this.prisma.trainingApplication.findUnique({
      where: { id },
      include: {
        service: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });
  }

  async updateTrainingApplication(id: string, dto: UpdateTrainingApplicationDto): Promise<TrainingApplication> {
    return this.prisma.trainingApplication.update({
      where: { id },
      data: dto,
      include: {
        service: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });
  }

  async updateTrainingApplicationStatus(id: string, status: string): Promise<TrainingApplication> {
    return this.prisma.trainingApplication.update({
      where: { id },
      data: { status: status as any },
      include: {
        service: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });
  }

  async deleteTrainingApplication(id: string): Promise<void> {
    await this.prisma.trainingApplication.delete({
      where: { id },
    });
  }

  // Consultancy Applications
  async createConsultancyApplication(dto: CreateConsultancyApplicationDto): Promise<any> {
    // Create consultancy request instead of service-specific application
    const result = await this.prisma.consultancyRequest.create({
      data: {
        userId: dto.userId || null,
        subject: dto.subject,
        description: dto.message || `${dto.consultancyName} application from ${dto.organization}`,
        contactPhone: dto.phone,
        preferredDate: dto.preferredDate ? new Date(dto.preferredDate) : null,
        scheduledAt: dto.preferredTime ? new Date(`${dto.preferredDate}T${dto.preferredTime}`) : null,
        status: 'new',
      },
    });

    // Fetch with relation if userId exists
    if (dto.userId) {
      return this.prisma.consultancyRequest.findUnique({
        where: { id: result.id },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
        },
      });
    }

    return result;
  }

  private generateReferenceNumber(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `TRN-${timestamp}-${random}`;
  }
}
