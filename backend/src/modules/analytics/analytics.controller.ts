import { Controller, Get, UseGuards } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AnalyticsController {
    constructor(private analyticsService: AnalyticsService) {}

    // GET /api/v1/admin/stats — dashboard summary (admin + staff)
    @Get('stats')
    @Roles(RoleName.admin, RoleName.staff)
    getStats() {
        return this.analyticsService.getDashboardStats();
    }

    // GET /api/v1/admin/reports — full breakdown (admin only)
    @Get('reports')
    @Roles(RoleName.admin)
    getReports() {
        return this.analyticsService.getFullReport();
    }
}
