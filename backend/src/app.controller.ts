import { Controller, Get, UseGuards } from '@nestjs/common';
import { AppService } from './app.service';
import { DatabaseService } from './database/database.service';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { AdminGuard } from './auth/guards/admin.guard';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly db: DatabaseService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  async getHealth() {
    let database = 'ok';

    try {
      await this.db.$queryRaw`SELECT 1`;
    } catch {
      database = 'degraded';
    }

    return {
      status: database === 'ok' ? 'ok' : 'degraded',
      database,
      timestamp: new Date().toISOString(),
      service: 'gCODE-Hub Backend',
      version: '1.0.0',
    };
  }

  /**
   * GET /api/admin/stats
   * Returns real counts from the database for the admin dashboard.
   */
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get('admin/stats')
  async getAdminStats() {
    const [
      totalVacancies,
      publishedVacancies,
      totalTenders,
      publishedTenders,
      totalCourses,
      publishedCourses,
      totalApplicants,
      totalUsers,
    ] = await Promise.all([
      this.db.vacancy?.count?.() ?? 0,
      this.db.vacancy?.count?.({ where: { status: 'published' } }) ?? 0,
      this.db.tender.count(),
      this.db.tender.count({ where: { status: 'published' } }),
      this.db.course.count(),
      this.db.course.count({ where: { isPublished: true } }),
      this.db.vacancyApplicant?.count?.() ?? 0,
      this.db.user.count(),
    ]);

    return {
      vacancies: { total: totalVacancies, published: publishedVacancies },
      tenders: { total: totalTenders, published: publishedTenders },
      courses: { total: totalCourses, published: publishedCourses },
      applicants: { total: totalApplicants },
      users: { total: totalUsers },
    };
  }
}