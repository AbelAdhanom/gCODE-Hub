import { Controller, Get, Param } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { mockData } from '../data/mock-data';

@Controller()
export class PublicController {
  constructor(private readonly db: DatabaseService) {}

  // ─── Courses (legacy short-path, now served by CoursesModule at /api/v1/public/courses)
  @Get('courses')
  getCourses() {
    return { success: true, data: mockData.courses, message: 'Courses retrieved successfully' };
  }

  @Get('courses/:slug')
  getCourse(@Param('slug') slug: string) {
    const course = mockData.courses.find(c => c.slug === slug);
    if (!course) return { success: false, message: 'Course not found' };
    return { success: true, data: course, message: 'Course retrieved successfully' };
  }

  // ─── Testimonials — from real DB with mock fallback
  @Get('testimonials')
  async getTestimonials() {
    try {
      const data = await this.db.testimonial.findMany({
        where: { isVerified: true },
        orderBy: { createdAt: 'desc' },
      });
      if (data.length > 0) return { success: true, data, message: 'Testimonials retrieved successfully' };
    } catch (_) {}
    return { success: true, data: mockData.testimonials, message: 'Testimonials retrieved successfully' };
  }

  // ─── Team — from real DB with mock fallback
  @Get('team')
  async getTeam() {
    try {
      const data = await this.db.teamProfile.findMany({ orderBy: { name: 'asc' } });
      if (data.length > 0) return { success: true, data, message: 'Team members retrieved successfully' };
    } catch (_) {}
    return { success: true, data: mockData.team, message: 'Team members retrieved successfully' };
  }

  // ─── Portfolio — from real DB with mock fallback
  @Get('portfolio')
  async getPortfolio() {
    try {
      const data = await this.db.portfolio.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: 'desc' },
      });
      if (data.length > 0) return { success: true, data, message: 'Portfolio retrieved successfully' };
    } catch (_) {}
    return { success: true, data: mockData.portfolio, message: 'Portfolio retrieved successfully' };
  }

  // ─── Products (legacy path — real products served by ProductsModule)
  @Get('products')
  getProducts() {
    return { success: true, data: mockData.products, message: 'Products retrieved successfully' };
  }

  @Get('products/:slug')
  getProduct(@Param('slug') slug: string) {
    const product = mockData.products.find(p => p.slug === slug);
    if (!product) return { success: false, message: 'Product not found' };
    return { success: true, data: product, message: 'Product retrieved successfully' };
  }

  // ─── Tenders (legacy path — real tenders served by TendersModule)
  @Get('tenders')
  getTenders() {
    return { success: true, data: mockData.tenders, message: 'Tenders retrieved successfully' };
  }

  @Get('tenders/:slug')
  getTender(@Param('slug') slug: string) {
    const tender = mockData.tenders.find(t => t.slug === slug);
    if (!tender) return { success: false, message: 'Tender not found' };
    return { success: true, data: tender, message: 'Tender retrieved successfully' };
  }

  // ─── Jobs (legacy path)
  @Get('jobs')
  getJobs() {
    return { success: true, data: mockData.jobs, message: 'Jobs retrieved successfully' };
  }

  @Get('jobs/:slug')
  getJob(@Param('slug') slug: string) {
    const job = mockData.jobs.find(j => j.slug === slug);
    if (!job) return { success: false, message: 'Job not found' };
    return { success: true, data: job, message: 'Job retrieved successfully' };
  }
}