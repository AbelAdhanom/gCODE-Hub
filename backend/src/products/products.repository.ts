import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateProductDto, UpdateProductDto, QueryProductsDto, LeadStatus } from './dto';
import { Product } from '@prisma/client';

@Injectable()
export class ProductsRepository {
  constructor(private prisma: DatabaseService) {}

  async create(dto: CreateProductDto): Promise<Product> {
    const slug = dto.slug || this.generateSlug(dto.name);

    return this.prisma.product.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        imageUrl: dto.imageUrl,
        price: dto.price ? parseFloat(String(dto.price)) : null,
        currency: dto.currency || 'ETB',
        duration: dto.duration,
        categoryId: dto.categoryId,
        tags: dto.tags || [],
        isPublished: dto.isPublished ?? false,
        isArchived: dto.isArchived ?? false,
        sortOrder: 0,
      },
    });
  }

  async findAll(query: QueryProductsDto) {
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
        { name: { contains: search} },
        { description: { contains: search} },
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
      if (tagsToFilter.length === 1) {
        where.tags = {
          array_contains: tagsToFilter[0],
        };
      } else if (tagsToFilter.length > 1) {
        const tagConditions = tagsToFilter.map(t => ({
          tags: {
            array_contains: t,
          },
        }));
        if (where.OR) {
          where.AND = [
            { OR: where.OR },
            { OR: tagConditions },
          ];
          delete where.OR;
        } else {
          where.OR = tagConditions;
        }
      }
    }

    // Map sortBy to actual field names (Prisma requires array for multiple sort fields)
    let orderBy: Array<Record<string, 'asc' | 'desc'>>;
    if (sortBy === 'name' || sortBy === 'price' || sortBy === 'createdAt') {
      orderBy = [{ [sortBy]: sortOrder }];
    } else {
      orderBy = [{ sortOrder: 'asc' }, { createdAt: 'desc' }];
    }

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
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
      this.prisma.product.count({ where }),
    ]);

    return {
      data: products.map(p => ({
        ...p,
        price: p.price ? Number(p.price) : undefined,
        tags: (Array.isArray(p.tags) ? p.tags : []) as string[],
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<Product | null> {
    return this.prisma.product.findUnique({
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

  async findBySlug(slug: string): Promise<Product | null> {
    return this.prisma.product.findUnique({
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

  async findPublished(query: QueryProductsDto) {
    return this.findAll({
      ...query,
      isPublished: true,
      isArchived: false,
    });
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    const data: any = {};

    if (dto.name !== undefined) data.name = dto.name;
    if (dto.slug !== undefined) data.slug = dto.slug;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.imageUrl !== undefined) data.imageUrl = dto.imageUrl;
    if (dto.price !== undefined) data.price = dto.price ? parseFloat(String(dto.price)) : null;
    if (dto.currency !== undefined) data.currency = dto.currency;
    if (dto.duration !== undefined) data.duration = dto.duration;
    if (dto.categoryId !== undefined) data.categoryId = dto.categoryId;
    if (dto.tags !== undefined) data.tags = dto.tags;
    if (dto.isPublished !== undefined) data.isPublished = dto.isPublished;
    if (dto.isArchived !== undefined) data.isArchived = dto.isArchived;

    return this.prisma.product.update({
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

  async archive(id: string): Promise<Product> {
    return this.prisma.product.update({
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

  async setPublished(id: string, isPublished: boolean): Promise<Product> {
    return this.prisma.product.update({ where: { id }, data: { isPublished }, include: { category: { select: { id: true, name: true, slug: true } } } });
  }

  async reorder(items: Array<{ id: string; sortOrder: number }>) {
    await this.prisma.$transaction(items.map(item => this.prisma.product.update({ where: { id: item.id }, data: { sortOrder: item.sortOrder } })));
  }

  async delete(id: string): Promise<void> {
    await this.prisma.product.delete({
      where: { id },
    });
  }

  async getAvailableTags(): Promise<string[]> {
    const products = await this.prisma.product.findMany({
      where: { isArchived: false },
      select: { tags: true },
    });

    const uniqueTags = new Set<string>();
    products.forEach(product => {
      if (Array.isArray(product.tags)) {
        product.tags.forEach(tag => uniqueTags.add(String(tag)));
      }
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

  // Software Inquiry methods
  async createSoftwareInquiry(userId: string | null, dto: any) {
    return this.prisma.softwareInquiry.create({
      data: {
        userId,
        projectName: dto.projectName,
        scope: dto.scope,
        budget: dto.budget ? parseFloat(String(dto.budget)) : null,
        timeline: dto.timeline,
        contactPhone: dto.contactPhone,
        company: dto.company,
        contactName: dto.contactName,
        contactEmail: dto.contactEmail,
        attachmentUrl: dto.attachmentUrl,
        status: 'new',
      },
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

  async findAllSoftwareInquiries(query: any = {}) {
    const { search, status, page = 1, limit = 10 } = query;

    const where: any = {};

    if (search) {
      where.OR = [
        { projectName: { contains: search} },
        { user: { fullName: { contains: search} } },
        { user: { email: { contains: search} } },
      ];
    }

    if (status && status !== 'all') {
      where.status = status;
    }

    const skip = (page - 1) * limit;

    const [inquiries, total] = await Promise.all([
      this.prisma.softwareInquiry.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.softwareInquiry.count({ where }),
    ]);

    return {
      data: inquiries.map(i => ({
        ...i,
        budget: i.budget ? Number(i.budget) : undefined,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findSoftwareInquiryById(id: string) {
    return this.prisma.softwareInquiry.findUnique({
      where: { id },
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

  async updateSoftwareInquiryStatus(id: string, status: LeadStatus) {
    return this.prisma.softwareInquiry.update({
      where: { id },
      data: { status: status as any },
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

  async deleteSoftwareInquiry(id: string) {
    return this.prisma.softwareInquiry.delete({
      where: { id },
    });
  }
}
