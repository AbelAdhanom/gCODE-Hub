import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { DatabaseService } from '../../database/database.service';
import { CreateServiceOfferingDto } from './dto/create-service-offering.dto';
import { UpdateServiceOfferingDto } from './dto/update-service-offering.dto';
import { QueryServiceOfferingsDto } from './dto/query-service-offerings.dto';
import { ReorderServiceItemDto } from './dto/reorder-service-offerings.dto';

@Injectable()
export class ServiceOfferingsRepository {
    constructor(private db: DatabaseService) {}

    async create(dto: CreateServiceOfferingDto) {
        return this.db.serviceOffering.create({
            data: {
                name: dto.name,
                slug: dto.slug,
                description: dto.description,
                iconUrl: dto.iconUrl,
                categoryId: dto.categoryId,
                tags: dto.tags ?? [],
                isPublished: dto.isPublished ?? false,
                sortOrder: dto.sortOrder ?? 0,
            },
            include: { category: { select: { id: true, name: true, slug: true } } },
        });
    }

    async findAll(query: QueryServiceOfferingsDto) {
        const { search, categoryId, isPublished, isArchived = false, page = 1, limit = 10 } = query;
        const skip = (page - 1) * limit;

        const where: Prisma.ServiceOfferingWhereInput = { isArchived };
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
            ];
        }
        if (categoryId) where.categoryId = categoryId;
        if (isPublished !== undefined) where.isPublished = isPublished;

        const [data, total] = await Promise.all([
            this.db.serviceOffering.findMany({
                where,
                skip,
                take: limit,
                orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
                include: { category: { select: { id: true, name: true, slug: true } } },
            }),
            this.db.serviceOffering.count({ where }),
        ]);

        return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
    }

    async findById(id: string) {
        const item = await this.db.serviceOffering.findUnique({
            where: { id },
            include: { category: { select: { id: true, name: true, slug: true } } },
        });
        if (!item) throw new NotFoundException(`Service offering ${id} not found`);
        return item;
    }

    async findBySlug(slug: string) {
        const item = await this.db.serviceOffering.findUnique({
            where: { slug },
            include: { category: { select: { id: true, name: true, slug: true } } },
        });
        if (!item) throw new NotFoundException(`Service offering '${slug}' not found`);
        return item;
    }

    async update(id: string, dto: UpdateServiceOfferingDto) {
        await this.findById(id);
        return this.db.serviceOffering.update({
            where: { id },
            data: {
                ...(dto.name !== undefined && { name: dto.name }),
                ...(dto.slug !== undefined && { slug: dto.slug }),
                ...(dto.description !== undefined && { description: dto.description }),
                ...(dto.iconUrl !== undefined && { iconUrl: dto.iconUrl }),
                ...(dto.categoryId !== undefined && { categoryId: dto.categoryId }),
                ...(dto.tags !== undefined && { tags: dto.tags }),
                ...(dto.isPublished !== undefined && { isPublished: dto.isPublished }),
                ...(dto.isArchived !== undefined && { isArchived: dto.isArchived }),
                ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
            },
            include: { category: { select: { id: true, name: true, slug: true } } },
        });
    }

    async archive(id: string) {
        await this.findById(id);
        return this.db.serviceOffering.update({
            where: { id },
            data: { isArchived: true, isPublished: false },
        });
    }

    async delete(id: string) {
        await this.findById(id);
        return this.db.serviceOffering.delete({ where: { id } });
    }

    async reorder(items: ReorderServiceItemDto[]) {
        await this.db.$transaction(
            items.map(({ id, sortOrder }) =>
                this.db.serviceOffering.update({ where: { id }, data: { sortOrder } }),
            ),
        );
    }
}
