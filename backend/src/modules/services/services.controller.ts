import { Controller, Get, Param } from '@nestjs/common';
import { ServicesService } from './services.service';

// All endpoints are public (no auth required).
@Controller('public')
export class ServicesController {
    constructor(private servicesService: ServicesService) {}

    // GET /api/v1/public/testimonials
    @Get('testimonials')
    getTestimonials() {
        return this.servicesService.getTestimonials();
    }

    // GET /api/v1/public/portfolio
    @Get('portfolio')
    getPortfolioHighlights() {
        return this.servicesService.getPortfolioHighlights();
    }

    // GET /api/v1/public/portfolio/:slug
    @Get('portfolio/:slug')
    getPortfolioItem(@Param('slug') slug: string) {
        return this.servicesService.getPortfolioItem(slug);
    }

    // GET /api/v1/public/team
    @Get('team')
    getTeamProfiles() {
        return this.servicesService.getTeamProfiles();
    }
}
