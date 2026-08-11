import { Injectable } from '@nestjs/common';
import { ServiceOfferingsRepository } from './service-offerings.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateServiceOfferingDto } from './dto/create-service-offering.dto';
import { UpdateServiceOfferingDto } from './dto/update-service-offering.dto';
import { QueryServiceOfferingsDto } from './dto/query-service-offerings.dto';
import { ReorderServiceOfferingsDto } from './dto/reorder-service-offerings.dto';

@Injectable()
export class ServiceOfferingsService {
    constructor(
        private repo: ServiceOfferingsRepository,
        private auditLogs: AuditLogsService,
    ) {}

    // ── Public ──────────────────────────────────────────────────────────────

    getPublished(query: QueryServiceOfferingsDto) {
        return this.repo.findAll({ ...query, isPublished: true, isArchived: false });
    }

    getBySlug(slug: string) {
        return this.repo.findBySlug(slug);
    }

    // ── Admin ────────────────────────────────────────────────────────────────

    findAll(query: QueryServiceOfferingsDto) {
        return this.repo.findAll(query);
    }

    findById(id: string) {
        return this.repo.findById(id);
    }

    async create(dto: CreateServiceOfferingDto, actorId: string) {
        const item = await this.repo.create(dto);
        await this.auditLogs.record({
            actorId,
            action: 'create',
            entity: 'service_offering',
            entityId: item.id,
        });
        return { success: true, message: 'Service offering created successfully.', data: item };
    }

    async update(id: string, dto: UpdateServiceOfferingDto, actorId: string) {
        const item = await this.repo.update(id, dto);
        await this.auditLogs.record({
            actorId,
            action: 'update',
            entity: 'service_offering',
            entityId: id,
            changes: dto as Record<string, unknown>,
        });
        return { success: true, message: 'Service offering updated successfully.', data: item };
    }

    async archive(id: string, actorId: string) {
        const item = await this.repo.archive(id);
        await this.auditLogs.record({
            actorId,
            action: 'update',
            entity: 'service_offering',
            entityId: id,
            changes: { isArchived: true },
        });
        return { success: true, message: 'Service offering archived successfully.', data: item };
    }

    async delete(id: string, actorId: string) {
        await this.repo.delete(id);
        await this.auditLogs.record({
            actorId,
            action: 'delete',
            entity: 'service_offering',
            entityId: id,
        });
        return { success: true, message: 'Service offering deleted successfully.' };
    }

    async reorder(dto: ReorderServiceOfferingsDto, actorId: string) {
        await this.repo.reorder(dto.items);
        await this.auditLogs.record({
            actorId,
            action: 'update',
            entity: 'service_offering',
            entityId: 'batch',
            changes: { reorder: dto.items },
        });
        return { success: true, message: 'Service offerings reordered successfully.' };
    }
}
