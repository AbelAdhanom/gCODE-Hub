import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { DatabaseService } from '../../database/database.service';
import { UpdatePortfolioDto } from './dto/update-portfolio.dto';

@Injectable()
export class ServicesRepository {
    constructor(private db: DatabaseService) {}

    // ── Public ─────────────────────────────────────────────────────────────

    findTestimonials() {
        return this.db.testimonial.findMany({
            where: { isVerified: true },
            orderBy: { createdAt: 'desc' },
            take: 20,
        });
    }

    findPortfolioHighlights() {
        return this.db.portfolio.findMany({
            where: { isPublished: true },
            orderBy: { completedAt: 'desc' },
            take: 12,
            select: {
                id: true,
                title: true,
                slug: true,
                client: true,
                description: true,
                tags: true,
                imageUrl: true,
                projectUrl: true,
                completedAt: true,
            },
        });
    }

    findPortfolioBySlug(slug: string) {
        return this.db.portfolio.findFirst({
            where: { slug, isPublished: true },
            include: { caseStudies: true },
        });
    }

    findTeamProfiles() {
        return this.db.teamProfile.findMany({ orderBy: { name: 'asc' } });
    }

    // ── Admin ──────────────────────────────────────────────────────────────

    // All portfolio items regardless of published state
    findAllPortfolioAdmin() {
        return this.db.portfolio.findMany({
            orderBy: { completedAt: 'desc' },
            include: { _count: { select: { caseStudies: true } } },
        });
    }

    async findPortfolioByIdAdmin(id: string) {
        const item = await this.db.portfolio.findUnique({
            where: { id },
            include: { caseStudies: true },
        });
        if (!item) {
            throw new NotFoundException({ code: 'PORTFOLIO_NOT_FOUND', message: `Portfolio item ${id} not found` });
        }
        return item;
    }

    async updatePortfolio(id: string, dto: UpdatePortfolioDto) {
        // Verify exists
        await this.findPortfolioByIdAdmin(id);

        const data: Prisma.PortfolioUpdateInput = {};
        if (dto.title       !== undefined) data.title       = dto.title;
        if (dto.client      !== undefined) data.client      = dto.client;
        if (dto.description !== undefined) data.description = dto.description;
        if (dto.imageUrl    !== undefined) data.imageUrl    = dto.imageUrl;
        if (dto.projectUrl  !== undefined) data.projectUrl  = dto.projectUrl;
        if (dto.isPublished !== undefined) data.isPublished = dto.isPublished;
        if (dto.completedAt !== undefined) data.completedAt = new Date(dto.completedAt);

        return this.db.portfolio.update({
            where: { id },
            data,
            include: { caseStudies: true },
        });
    }
}
