import { Controller, Get, Param } from '@nestjs/common';
import { mockData } from '../data/mock-data';

@Controller()
export class PublicController {
  // Courses endpoints
  @Get('courses')
  getCourses() {
    return {
      success: true,
      data: mockData.courses,
      message: 'Courses retrieved successfully'
    };
  }

  @Get('courses/:slug')
  getCourse(@Param('slug') slug: string) {
    const course = mockData.courses.find(c => c.slug === slug);
    if (!course) {
      return {
        success: false,
        message: 'Course not found'
      };
    }
    return {
      success: true,
      data: course,
      message: 'Course retrieved successfully'
    };
  }

  // Testimonials endpoint
  @Get('testimonials')
  getTestimonials() {
    return {
      success: true,
      data: mockData.testimonials,
      message: 'Testimonials retrieved successfully'
    };
  }

  // Team endpoint
  @Get('team')
  getTeam() {
    return {
      success: true,
      data: mockData.team,
      message: 'Team members retrieved successfully'
    };
  }

  // Portfolio endpoint
  @Get('portfolio')
  getPortfolio() {
    return {
      success: true,
      data: mockData.portfolio,
      message: 'Portfolio retrieved successfully'
    };
  }

  // Products endpoints
  @Get('products')
  getProducts() {
    return {
      success: true,
      data: mockData.products,
      message: 'Products retrieved successfully'
    };
  }

  @Get('products/:slug')
  getProduct(@Param('slug') slug: string) {
    const product = mockData.products.find(p => p.slug === slug);
    if (!product) {
      return {
        success: false,
        message: 'Product not found'
      };
    }
    return {
      success: true,
      data: product,
      message: 'Product retrieved successfully'
    };
  }

  // Tenders endpoints
  @Get('tenders')
  getTenders() {
    return {
      success: true,
      data: mockData.tenders,
      message: 'Tenders retrieved successfully'
    };
  }

  @Get('tenders/:slug')
  getTender(@Param('slug') slug: string) {
    const tender = mockData.tenders.find(t => t.slug === slug);
    if (!tender) {
      return {
        success: false,
        message: 'Tender not found'
      };
    }
    return {
      success: true,
      data: tender,
      message: 'Tender retrieved successfully'
    };
  }

  // Jobs endpoints
  @Get('jobs')
  getJobs() {
    return {
      success: true,
      data: mockData.jobs,
      message: 'Jobs retrieved successfully'
    };
  }

  @Get('jobs/:slug')
  getJob(@Param('slug') slug: string) {
    const job = mockData.jobs.find(j => j.slug === slug);
    if (!job) {
      return {
        success: false,
        message: 'Job not found'
      };
    }
    return {
      success: true,
      data: job,
      message: 'Job retrieved successfully'
    };
  }
}