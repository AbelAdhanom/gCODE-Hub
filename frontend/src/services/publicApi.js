import { apiService, USE_MOCK } from './api.js';
import { 
  courses, 
  testimonials, 
  team, 
  portfolio, 
  products, 
  tenders, 
  jobs 
} from '../data/mockData.js';

class PublicApiService {
  // Courses
  async getCourses() {
    if (USE_MOCK) {
      return courses;
    }
    try {
      const response = await apiService.get('/courses');
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch courses from API, using mock data:', error);
      return courses;
    }
  }

  async getCourse(slug) {
    if (USE_MOCK) {
      return courses.find(c => c.slug === slug);
    }
    try {
      const response = await apiService.get(`/courses/${slug}`);
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch course from API, using mock data:', error);
      return courses.find(c => c.slug === slug);
    }
  }

  // Testimonials
  async getTestimonials() {
    if (USE_MOCK) {
      return testimonials;
    }
    try {
      const response = await apiService.get('/testimonials');
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch testimonials from API, using mock data:', error);
      return testimonials;
    }
  }

  // Team
  async getTeam() {
    if (USE_MOCK) {
      return team;
    }
    try {
      const response = await apiService.get('/team');
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch team from API, using mock data:', error);
      return team;
    }
  }

  // Portfolio
  async getPortfolio() {
    if (USE_MOCK) {
      return portfolio;
    }
    try {
      const response = await apiService.get('/portfolio');
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch portfolio from API, using mock data:', error);
      return portfolio;
    }
  }

  // Products
  async getProducts() {
    if (USE_MOCK) {
      return products;
    }
    try {
      const response = await apiService.get('/products');
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch products from API, using mock data:', error);
      return products;
    }
  }

  async getProduct(slug) {
    if (USE_MOCK) {
      return products.find(p => p.slug === slug);
    }
    try {
      const response = await apiService.get(`/products/${slug}`);
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch product from API, using mock data:', error);
      return products.find(p => p.slug === slug);
    }
  }

  // Tenders
  async getTenders() {
    if (USE_MOCK) {
      return tenders;
    }
    try {
      const response = await apiService.get('/tenders');
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch tenders from API, using mock data:', error);
      return tenders;
    }
  }

  async getTender(slug) {
    if (USE_MOCK) {
      return tenders.find(t => t.slug === slug);
    }
    try {
      const response = await apiService.get(`/tenders/${slug}`);
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch tender from API, using mock data:', error);
      return tenders.find(t => t.slug === slug);
    }
  }

  // Jobs
  async getJobs() {
    if (USE_MOCK) {
      return jobs;
    }
    try {
      const response = await apiService.get('/jobs');
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch jobs from API, using mock data:', error);
      return jobs;
    }
  }

  async getJob(slug) {
    if (USE_MOCK) {
      return jobs.find(j => j.slug === slug);
    }
    try {
      const response = await apiService.get(`/jobs/${slug}`);
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch job from API, using mock data:', error);
      return jobs.find(j => j.slug === slug);
    }
  }

  // Health check
  async health() {
    try {
      return await apiService.get('/health');
    } catch (error) {
      throw new Error('Backend health check failed');
    }
  }
}

export const publicApi = new PublicApiService();