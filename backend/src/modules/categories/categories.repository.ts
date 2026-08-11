import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { DatabaseService } from '../../database/database.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { QueryCategoriesDto } from './dto/query-categories.dto';
import { ReorderItemDto } from './dto/reorder-categories.dto';

@Injectable()
export class CategoriesRepository {
    constructor(private db: DatabaseService) {}

    async create(dto: CreateCategoryDto) {
        return this.db.category.create({
            data: {
                name: dto.name,
                slug: dto.slug || this.generateSlug(dto.name),
                type: dto.type,
                description: dto.description,
                parentId: dto.parentId,
                tags: dto.tags ?? [],
                isActive: dto.isActive ?? true,
                sortOrder: dto.sortOrder ?? 0,
            },
            include: { 
                parent: { select: { id: true, name: true, slug: true } },
                children: { select: { id: true, name: true, slug: true } }
            },
        });
    }

    async findAll(query: QueryCategoriesDto) {
        const { search, type, parentId, isActive, isArchived, page = 1, limit = 10 } = query;
        const skip = (page - 1) * limit;

        const where: Prisma.CategoryWhereInput = {};
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
            ];
        }
        if (type) where.type = type;
        if (parentId) where.parentId = parentId;
        if (isActive !== undefined) where.isActive = isActive;
        // Note: isArchived is handled via isActive field (isActive = false means archived)

        const [data, total] = await Promise.all([
            this.db.category.findMany({
                where,
                skip,
                take: limit,
                orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
                include: { 
                    parent: { select: { id: true, name: true, slug: true } },
                    children: { select: { id: true, name: true, slug: true } }
                },
            }),
            this.db.category.count({ where }),
        ]);

        return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
    }

    async findById(id: string) {
        const category = await this.db.category.findUnique({
            where: { id },
            include: { 
                parent: { select: { id: true, name: true, slug: true } },
                children: { select: { id: true, name: true, slug: true } }
            },
        });
        if (!category) throw new NotFoundException(`Category ${id} not found`);
        return category;
    }

    async findBySlug(slug: string) {
        const category = await this.db.category.findUnique({
            where: { slug },
            include: { 
                parent: { select: { id: true, name: true, slug: true } },
                children: { select: { id: true, name: true, slug: true } }
            },
        });
        if (!category) throw new NotFoundException(`Category '${slug}' not found`);
        return category;
    }

    async findBySlugWithChildren(slug: string) {
        const category = await this.db.category.findUnique({
            where: { slug, isActive: true },
            include: { 
                parent: { select: { id: true, name: true, slug: true } },
                children: { 
                    where: { isActive: true },
                    select: { id: true, name: true, slug: true, type: true, description: true },
                    orderBy: { sortOrder: 'asc' }
                }
            },
        });
        if (!category) throw new NotFoundException(`Category '${slug}' not found`);
        return category;
    }

    async findByType(type: string, query: QueryCategoriesDto) {
        return this.findAll({ ...query, type });
    }

    async update(id: string, dto: UpdateCategoryDto) {
        await this.findById(id);
        return this.db.category.update({
            where: { id },
            data: {
                ...(dto.name !== undefined && { name: dto.name }),
                ...(dto.slug !== undefined && { slug: dto.slug }),
                ...(dto.type !== undefined && { type: dto.type }),
                ...(dto.description !== undefined && { description: dto.description }),
                ...(dto.parentId !== undefined && { parentId: dto.parentId }),
                ...(dto.tags !== undefined && { tags: dto.tags }),
                ...(dto.isActive !== undefined && { isActive: dto.isActive }),
                ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
            },
            include: { 
                parent: { select: { id: true, name: true, slug: true } },
                children: { select: { id: true, name: true, slug: true } }
            },
        });
    }

    async archive(id: string) {
        await this.findById(id);
        return this.db.category.update({
            where: { id },
            data: { isActive: false },
        });
    }

    async delete(id: string) {
        await this.findById(id);
        return this.db.category.delete({ where: { id } });
    }

    async reorder(items: ReorderItemDto[]) {
        await this.db.$transaction(
            items.map(({ id, sortOrder }) =>
                this.db.category.update({ where: { id }, data: { sortOrder } }),
            ),
        );
    }

    async countDependentEntities(categoryId: string) {
        const [jobsCount, tendersCount, productsCount, servicesCount] = await Promise.all([
            this.db.job.count({ where: { categoryId } }),
            this.db.tender.count({ where: { categoryId } }),
            this.db.product.count({ where: { categoryId } }),
            this.db.serviceOffering.count({ where: { categoryId } }),
        ]);
        return { jobsCount, tendersCount, productsCount, servicesCount };
    }

    private generateSlug(name: string): string {
        return name
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '') // Remove special chars
            .replace(/\s+/g, '-')     // Replace spaces with hyphens
            .replace(/-+/g, '-')      // Replace multiple hyphens with single
            .replace(/^-|-$/g, '');   // Remove leading/trailing hyphens
    }
}