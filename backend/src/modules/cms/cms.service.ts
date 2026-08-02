import { Injectable } from '@nestjs/common';
import { CmsRepository } from './cms.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { UpdateCmsPageDto } from './dto/update-cms-page.dto';

@Injectable()
export class CmsService {
    constructor(
        private repo: CmsRepository,
        private auditLogs: AuditLogsService,
    ) {}

    // ── Public ──────────────────────────────────────────────────────────────

    async findAll(lang: 'en' | 'am' = 'en') {
        const pages = await this.repo.findAll();
        return pages.map((p) => this.toResponse(p, lang));
    }

    async findBySlug(slug: string, lang: 'en' | 'am' = 'en') {
        const page = await this.repo.findBySlug(slug);
        return this.toResponse(page, lang);
    }

    // ── Admin ────────────────────────────────────────────────────────────────

    // Returns raw rows (all fields, all statuses) — no lang transformation
    findAllAdmin() {
        return this.repo.findAllAdmin();
    }

    findBySlugAdmin(slug: string) {
        return this.repo.findBySlugAdmin(slug);
    }

    async update(slug: string, dto: UpdateCmsPageDto, actorId: string) {
        const page = await this.repo.updateBySlug(slug, dto);

        await this.auditLogs.record({
            actorId,
            action: 'update',
            entity: 'cms_page',
            entityId: slug,
            changes: dto as Record<string, unknown>,
        });

        return { success: true, data: page };
    }

    // ── Shared helper ────────────────────────────────────────────────────────

    private toResponse(page: any, lang: 'en' | 'am') {
        return {
            slug:      page.slug,
            title:     lang === 'am' && page.titleAm   ? page.titleAm   : page.title,
            content:   lang === 'am' && page.contentAm ? page.contentAm : page.content,
            updatedAt: page.updatedAt,
        };
    }
}
