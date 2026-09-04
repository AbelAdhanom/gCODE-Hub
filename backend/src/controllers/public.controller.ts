import { Controller, Get, Param } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Controller()
export class PublicController {
  constructor(private readonly db: DatabaseService) {}

  // ─── Courses (legacy short-path, now served by CoursesModule at /api/v1/public/courses)
  @Get('courses')
  async getCourses() {
    try {
      const data = await this.db.course.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: 'desc' },
      });
      return { success: true, data, message: 'Courses retrieved successfully' };
    } catch (error) {
      return { success: false, data: [], message: 'Failed to retrieve courses' };
    }
  }

  @Get('courses/:slug')
  async getCourse(@Param('slug') slug: string) {
    try {
      const course = await this.db.course.findFirst({
        where: { slug, isPublished: true },
      });
      if (!course) return { success: false, message: 'Course not found' };
      return { success: true, data: course, message: 'Course retrieved successfully' };
    } catch (error) {
      return { success: false, message: 'Failed to retrieve course' };
    }
  }

  // ─── Testimonials — from real DB
  @Get('testimonials')
  async getTestimonials() {
    try {
      const data = await this.db.testimonial.findMany({
        where: { isVerified: true },
        orderBy: { createdAt: 'desc' },
      });
      return { success: true, data, message: 'Testimonials retrieved successfully' };
    } catch (error) {
      return { success: false, data: [], message: 'Failed to retrieve testimonials' };
    }
  }

  // ─── Team — from real DB
  @Get('team')
  async getTeam() {
    try {
      const data = await this.db.teamProfile.findMany({ orderBy: { name: 'asc' } });
      return { success: true, data, message: 'Team members retrieved successfully' };
    } catch (error) {
      return { success: false, data: [], message: 'Failed to retrieve team members' };
    }
  }

  // ─── Portfolio — from real DB
  @Get('portfolio')
  async getPortfolio() {
    try {
      const data = await this.db.portfolio.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: 'desc' },
      });
      return { success: true, data, message: 'Portfolio retrieved successfully' };
    } catch (error) {
      return { success: false, data: [], message: 'Failed to retrieve portfolio' };
    }
  }

  // ─── Products (legacy path — real products served by ProductsModule)
  @Get('products')
  async getProducts() {
    try {
      const data = await this.db.product.findMany({
        where: { isPublished: true, isArchived: false },
        orderBy: { createdAt: 'desc' },
      });
      return { success: true, data, message: 'Products retrieved successfully' };
    } catch (error) {
      return { success: false, data: [], message: 'Failed to retrieve products' };
    }
  }

  @Get('products/:slug')
  async getProduct(@Param('slug') slug: string) {
    try {
      const product = await this.db.product.findFirst({
        where: { slug, isPublished: true, isArchived: false },
      });
      if (!product) return { success: false, message: 'Product not found' };
      return { success: true, data: product, message: 'Product retrieved successfully' };
    } catch (error) {
      return { success: false, message: 'Failed to retrieve product' };
    }
  }

  // ─── Tenders (legacy path — real tenders served by TendersModule)
  @Get('tenders')
  async getTenders() {
    try {
      const data = await this.db.tender.findMany({
        where: { status: 'published' },
        orderBy: { deadline: 'asc' },
      });
      return { success: true, data, message: 'Tenders retrieved successfully' };
    } catch (error) {
      return { success: false, data: [], message: 'Failed to retrieve tenders' };
    }
  }

  @Get('tenders/:slug')
  async getTender(@Param('slug') slug: string) {
    try {
      const tender = await this.db.tender.findFirst({
        where: { slug, status: 'published' },
      });
      if (!tender) return { success: false, message: 'Tender not found' };
      return { success: true, data: tender, message: 'Tender retrieved successfully' };
    } catch (error) {
      return { success: false, message: 'Failed to retrieve tender' };
    }
  }

  // ─── Jobs (legacy path - use vacancies from database)
  @Get('jobs')
  async getJobs() {
    try {
      const data = await this.db.vacancy.findMany({
        where: { status: 'published' },
        orderBy: { createdAt: 'desc' },
      });
      return { success: true, data, message: 'Jobs retrieved successfully' };
    } catch (error) {
      return { success: false, data: [], message: 'Failed to retrieve jobs' };
    }
  }

  @Get('jobs/:slug')
  async getJob(@Param('slug') slug: string) {
    try {
      const job = await this.db.vacancy.findFirst({
        where: { slug, status: 'published' },
      });
      if (!job) return { success: false, message: 'Job not found' };
      return { success: true, data: job, message: 'Job retrieved successfully' };
    } catch (error) {
      return { success: false, message: 'Failed to retrieve job' };
    }
  }
}