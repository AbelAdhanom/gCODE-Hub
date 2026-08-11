import { Injectable } from '@nestjs/common';
import { ProductsRepository } from './products.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';
import { ReorderProductsDto } from './dto/reorder-products.dto';

@Injectable()
export class ProductsService {
    constructor(
        private repo: ProductsRepository,
        private auditLogs: AuditLogsService,
    ) {}

    // ── Public ──────────────────────────────────────────────────────────────

    getPublished(query: QueryProductsDto) {
        return this.repo.findAll({ ...query, isPublished: true, isArchived: false });
    }

    getBySlug(slug: string) {
        return this.repo.findBySlug(slug);
    }

    // ── Admin ────────────────────────────────────────────────────────────────

    findAll(query: QueryProductsDto) {
        return this.repo.findAll(query);
    }

    findById(id: string) {
        return this.repo.findById(id);
    }

    async create(dto: CreateProductDto, actorId: string) {
        const product = await this.repo.create(dto);
        await this.auditLogs.record({
            actorId,
            action: 'create',
            entity: 'product',
            entityId: product.id,
        });
        return { success: true, message: 'Product created successfully.', data: product };
    }

    async update(id: string, dto: UpdateProductDto, actorId: string) {
        const product = await this.repo.update(id, dto);
        await this.auditLogs.record({
            actorId,
            action: 'update',
            entity: 'product',
            entityId: id,
            changes: dto as Record<string, unknown>,
        });
        return { success: true, message: 'Product updated successfully.', data: product };
    }

    async archive(id: string, actorId: string) {
        const product = await this.repo.archive(id);
        await this.auditLogs.record({
            actorId,
            action: 'update',
            entity: 'product',
            entityId: id,
            changes: { isArchived: true },
        });
        return { success: true, message: 'Product archived successfully.', data: product };
    }

    async delete(id: string, actorId: string) {
        await this.repo.delete(id);
        await this.auditLogs.record({
            actorId,
            action: 'delete',
            entity: 'product',
            entityId: id,
        });
        return { success: true, message: 'Product deleted successfully.' };
    }

    async reorder(dto: ReorderProductsDto, actorId: string) {
        await this.repo.reorder(dto.items);
        await this.auditLogs.record({
            actorId,
            action: 'update',
            entity: 'product',
            entityId: 'batch',
            changes: { reorder: dto.items },
        });
        return { success: true, message: 'Products reordered successfully.' };
    }
}
