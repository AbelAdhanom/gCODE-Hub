import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class ServicesRepository {
    constructor(private db: DatabaseService) {}

    // Testimonials — used on Home & Services pages
    findTestimonials() {
        return this.db.testimonial.findMany({
            where: { isVerified: true },
            orderBy: { createdAt: 'desc' },
            take: 20,
        });
    }

    // Portfolio highlights — used on Home & Services pages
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

    // Single portfolio item with its case studies
    findPortfolioBySlug(slug: string) {
        return this.db.portfolio.findFirst({
            where: { slug, isPublished: true },
            include: { caseStudies: true },
        });
    }

    // Team profiles — used on About page
    findTeamProfiles() {
        return this.db.teamProfile.findMany({
            orderBy: { name: 'asc' },
        });
    }
}
