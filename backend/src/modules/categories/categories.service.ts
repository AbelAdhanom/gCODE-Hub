import { Injectable, ConflictException, BadRequestException } from '@nestjs/common';
import { CategoriesRepository } from './categories.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { QueryCategoriesDto } from './dto/query-categories.dto';
import { ReorderCategoriesDto } from './dto/reorder-categories.dto';

@Injectable()
export class CategoriesService {
    constructor(
        private repo: CategoriesRepository,
        private auditLogs: AuditLogsService,
    ) {}

    // ── Public ──────────────────────────────────────────────────────────────

    getPublished(query: QueryCategoriesDto) {
        return this.repo.findAll({ ...query, isActive: true });
    }

    getBySlug(slug: string) {
        return this.repo.findBySlugWithChildren(slug);
    }

    getByType(type: string, query: QueryCategoriesDto) {
        return this.repo.findByType(type, { ...query, isActive: true });
    }

    // ── Admin ────────────────────────────────────────────────────────────────

    findAll(query: QueryCategoriesDto) {
        return this.repo.findAll(query);
    }

    findById(id: string) {
        return this.repo.findById(id);
    }

    async create(dto: CreateCategoryDto, actorId: string) {
        // Validate parent exists if provided
        if (dto.parentId) {
            try {
                await this.repo.findById(dto.parentId);
            } catch {
                throw new BadRequestException(`Parent category '${dto.parentId}' not found`);
            }
        }

        try {
            const category = await this.repo.create(dto);
            await this.auditLogs.record({
                actorId,
                action: 'create',
                entity: 'category',
                entityId: category.id,
            });
            return { success: true, message: 'Category created successfully.', data: category };
        } catch (error) {
            if (error.code === 'P2002') {
                throw new ConflictException(`Category with slug '${dto.slug || dto.name}' already exists`);
            }
            throw error;
        }
    }

    async update(id: string, dto: UpdateCategoryDto, actorId: string) {
        // Validate parent exists if provided
        if (dto.parentId) {
            try {
                await this.repo.findById(dto.parentId);
            } catch {
                throw new BadRequestException(`Parent category '${dto.parentId}' not found`);
            }
            
            // Prevent circular reference
            if (dto.parentId === id) {
                throw new BadRequestException('Category cannot be its own parent');
            }
        }

        try {
            const category = await this.repo.update(id, dto);
            await this.auditLogs.record({
                actorId,
                action: 'update',
                entity: 'category',
                entityId: id,
                changes: dto as Record<string, unknown>,
            });
            return { success: true, message: 'Category updated successfully.', data: category };
        } catch (error) {
            if (error.code === 'P2002') {
                throw new ConflictException(`Category with slug '${dto.slug}' already exists`);
            }
            throw error;
        }
    }

    async archive(id: string, actorId: string) {
        // Check for dependent entities
        const dependencies = await this.repo.countDependentEntities(id);
        const totalDependencies = Object.values(dependencies).reduce((sum, count) => sum + count, 0);
        
        if (totalDependencies > 0) {
            const dependencyTypes = Object.entries(dependencies)
                .filter(([, count]) => count > 0)
                .map(([type, count]) => `${count} ${type.replace('Count', '')}`)
                .join(', ');
            throw new ConflictException(
                `Cannot archive category: ${dependencyTypes} depend on it`
            );
        }

        const category = await this.repo.archive(id);
        await this.auditLogs.record({
            actorId,
            action: 'update',
            entity: 'category',
            entityId: id,
            changes: { isActive: false },
        });
        return { success: true, message: 'Category archived successfully.', data: category };
    }

    async delete(id: string, actorId: string) {
        // Check for dependent entities
        const dependencies = await this.repo.countDependentEntities(id);
        const totalDependencies = Object.values(dependencies).reduce((sum, count) => sum + count, 0);
        
        if (totalDependencies > 0) {
            const dependencyTypes = Object.entries(dependencies)
                .filter(([, count]) => count > 0)
                .map(([type, count]) => `${count} ${type.replace('Count', '')}`)
                .join(', ');
            throw new ConflictException(
                `Cannot delete category: ${dependencyTypes} depend on it`
            );
        }

        await this.repo.delete(id);
        await this.auditLogs.record({
            actorId,
            action: 'delete',
            entity: 'category',
            entityId: id,
        });
        return { success: true, message: 'Category deleted successfully.' };
    }

    async reorder(dto: ReorderCategoriesDto, actorId: string) {
        await this.repo.reorder(dto.items);
        await this.auditLogs.record({
            actorId,
            action: 'update',
            entity: 'category',
            entityId: 'batch',
            changes: { reorder: dto.items },
        });
        return { success: true, message: 'Categories reordered successfully.' };
    }
}