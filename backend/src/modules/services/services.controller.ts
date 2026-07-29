import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { ServicesService } from './services.service';
import { UpdatePortfolioDto } from './dto/update-portfolio.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';

// ── Public routes ──────────────────────────────────────────────────────────────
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

// ── Admin routes ───────────────────────────────────────────────────────────────
@Controller('admin/content/portfolio')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleName.admin, RoleName.staff)
export class AdminPortfolioController {
    constructor(private servicesService: ServicesService) {}

    // GET /api/v1/admin/content/portfolio  — all items (published + draft)
    @Get()
    findAll() {
        return this.servicesService.findAllPortfolioAdmin();
    }

    // GET /api/v1/admin/content/portfolio/:id
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.servicesService.findPortfolioByIdAdmin(id);
    }

    // PATCH /api/v1/admin/content/portfolio/:id
    @Patch(':id')
    update(
        @Param('id') id: string,
        @Body() dto: UpdatePortfolioDto,
        @CurrentUser() actor: any,
    ) {
        return this.servicesService.updatePortfolio(id, dto, actor.id);
    }
}
