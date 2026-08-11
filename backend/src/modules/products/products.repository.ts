import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { DatabaseService } from '../../database/database.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';
import { ReorderItemDto } from './dto/reorder-products.dto';

@Injectable()
export class ProductsRepository {
    constructor(private db: DatabaseService) {}

    async create(dto: CreateProductDto) {
        return this.db.product.create({
            data: {
                name: dto.name,
                slug: dto.slug,
                description: dto.description,
                imageUrl: dto.imageUrl,
                price: dto.price ? dto.price : undefined,
                currency: dto.currency ?? 'ETB',
                categoryId: dto.categoryId,
                tags: dto.tags ?? [],
                isPublished: dto.isPublished ?? false,
                sortOrder: dto.sortOrder ?? 0,
            },
            include: { category: { select: { id: true, name: true, slug: true } } },
        });
    }

    async findAll(query: QueryProductsDto) {
        const { search, categoryId, isPublished, isArchived = false, page = 1, limit = 10 } = query;
        const skip = (page - 1) * limit;

        const where: Prisma.ProductWhereInput = { isArchived };
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
            ];
        }
        if (categoryId) where.categoryId = categoryId;
        if (isPublished !== undefined) where.isPublished = isPublished;

        const [data, total] = await Promise.all([
            this.db.product.findMany({
                where,
                skip,
                take: limit,
                orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
                include: { category: { select: { id: true, name: true, slug: true } } },
            }),
            this.db.product.count({ where }),
        ]);

        return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
    }

    async findById(id: string) {
        const product = await this.db.product.findUnique({
            where: { id },
            include: { category: { select: { id: true, name: true, slug: true } } },
        });
        if (!product) throw new NotFoundException(`Product ${id} not found`);
        return product;
    }

    async findBySlug(slug: string) {
        const product = await this.db.product.findUnique({
            where: { slug },
            include: { category: { select: { id: true, name: true, slug: true } } },
        });
        if (!product) throw new NotFoundException(`Product '${slug}' not found`);
        return product;
    }

    async update(id: string, dto: UpdateProductDto) {
        await this.findById(id);
        return this.db.product.update({
            where: { id },
            data: {
                ...(dto.name !== undefined && { name: dto.name }),
                ...(dto.slug !== undefined && { slug: dto.slug }),
                ...(dto.description !== undefined && { description: dto.description }),
                ...(dto.imageUrl !== undefined && { imageUrl: dto.imageUrl }),
                ...(dto.price !== undefined && { price: dto.price }),
                ...(dto.currency !== undefined && { currency: dto.currency }),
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
        return this.db.product.update({
            where: { id },
            data: { isArchived: true, isPublished: false },
        });
    }

    async delete(id: string) {
        await this.findById(id);
        return this.db.product.delete({ where: { id } });
    }

    async reorder(items: ReorderItemDto[]) {
        await this.db.$transaction(
            items.map(({ id, sortOrder }) =>
                this.db.product.update({ where: { id }, data: { sortOrder } }),
            ),
        );
    }
}
