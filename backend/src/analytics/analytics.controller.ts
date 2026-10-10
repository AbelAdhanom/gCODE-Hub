import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AnalyticsService } from './analytics.service';

interface DateRangeQuery {
  start?: string;
  end?: string;
}

@Controller('v1/admin/analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  /**
   * GET /api/v1/admin/analytics/products
   * Get real product analytics
   */
  @Get('products')
  async getProductAnalytics(
    @Query('start') start?: string,
    @Query('end') end?: string
  ) {
    const dateRange: DateRangeQuery = { start, end };
    return this.analyticsService.getProductAnalytics(dateRange);
  }

  /**
   * GET /api/v1/admin/analytics/vacancies
   * Get real vacancy analytics
   */
  @Get('vacancies')
  async getVacancyAnalytics(
    @Query('start') start?: string,
    @Query('end') end?: string
  ) {
    const dateRange: DateRangeQuery = { start, end };
    return this.analyticsService.getVacancyAnalytics(dateRange);
  }

  /**
   * GET /api/v1/admin/analytics/services
   * Get real service analytics
   */
  @Get('services')
  async getServiceAnalytics(
    @Query('start') start?: string,
    @Query('end') end?: string
  ) {
    const dateRange: DateRangeQuery = { start, end };
    return this.analyticsService.getServiceAnalytics(dateRange);
  }

  /**
   * GET /api/v1/admin/analytics/tenders
   * Get real tender analytics
   */
  @Get('tenders')
  async getTenderAnalytics(
    @Query('start') start?: string,
    @Query('end') end?: string
  ) {
    const dateRange: DateRangeQuery = { start, end };
    return this.analyticsService.getTenderAnalytics(dateRange);
  }

  /**
   * GET /api/v1/admin/analytics/internships
   * Get real internship analytics
   */
  @Get('internships')
  async getInternshipAnalytics(
    @Query('start') start?: string,
    @Query('end') end?: string
  ) {
    const dateRange: DateRangeQuery = { start, end };
    return this.analyticsService.getInternshipAnalytics(dateRange);
  }

  /**
   * GET /api/v1/admin/analytics/events
   * Get real event analytics
   */
  @Get('events')
  async getEventAnalytics(
    @Query('start') start?: string,
    @Query('end') end?: string
  ) {
    const dateRange: DateRangeQuery = { start, end };
    return this.analyticsService.getEventAnalytics(dateRange);
  }

  /**
   * GET /api/v1/admin/analytics/news
   * Get real news analytics
   */
  @Get('news')
  async getNewsAnalytics(
    @Query('start') start?: string,
    @Query('end') end?: string
  ) {
    const dateRange: DateRangeQuery = { start, end };
    return this.analyticsService.getNewsAnalytics(dateRange);
  }

  /**
   * GET /api/v1/admin/analytics/courses
   * Get real course analytics
   */
  @Get('courses')
  async getCourseAnalytics(
    @Query('start') start?: string,
    @Query('end') end?: string
  ) {
    const dateRange: DateRangeQuery = { start, end };
    return this.analyticsService.getCourseAnalytics(dateRange);
  }

  /**
   * GET /api/v1/admin/analytics/partnerships
   * Get partnership analytics
   */
  @Get('partnerships')
  async getPartnershipAnalytics(
    @Query('start') start?: string,
    @Query('end') end?: string
  ) {
    const dateRange: DateRangeQuery = { start, end };
    return this.analyticsService.getPartnershipAnalytics(dateRange);
  }

}
