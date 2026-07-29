import { Injectable, NotFoundException } from '@nestjs/common';
import { ServicesRepository } from './services.repository';

@Injectable()
export class ServicesService {
    constructor(private repo: ServicesRepository) {}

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
}
