import { Injectable, NotFoundException } from '@nestjs/common';
import { ServicesRepository } from './services.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { UpdatePortfolioDto } from './dto/update-portfolio.dto';

@Injectable()
export class ServicesService {
    constructor(
        private repo: ServicesRepository,
        private auditLogs: AuditLogsService,
    ) {}

    // ── Public ──────────────────────────────────────────────────────────────

    getTestimonials() {
        return this.repo.findTestimonials();
    }

    getPortfolioHighlights() {
        return this.repo.findPortfolioHighlights();
    }

    async getPortfolioItem(slug: string) {
        const item = await this.repo.findPortfolioBySlug(slug);
        if (!item) {
            throw new NotFoundException({ code: 'PORTFOLIO_NOT_FOUND', message: `Portfolio item '${slug}' not found` });
        }
        return item;
    }

    getTeamProfiles() {
        return this.repo.findTeamProfiles();
    }

    // ── Admin ────────────────────────────────────────────────────────────────

    findAllPortfolioAdmin() {
        return this.repo.findAllPortfolioAdmin();
    }

    findPortfolioByIdAdmin(id: string) {
        return this.repo.findPortfolioByIdAdmin(id);
    }

    async updatePortfolio(id: string, dto: UpdatePortfolioDto, actorId: string) {
        const item = await this.repo.updatePortfolio(id, dto);

        await this.auditLogs.record({
            actorId,
            action: 'update',
            entity: 'portfolio',
            entityId: id,
            changes: dto as Record<string, unknown>,
        });

        return { success: true, data: item };
    }
}
