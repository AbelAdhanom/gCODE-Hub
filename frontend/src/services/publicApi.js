import { apiService, USE_MOCK } from './api.js';

class PublicApiService {
  // Courses
  async getCourses() {
    try {
      const response = await apiService.get('/v1/public/courses');
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch courses:', error);
      return [];
    }
  }

  async getCourse(slug) {
    try {
      const response = await apiService.get(`/v1/public/courses/${slug}`);
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch course:', error);
      return null;
    }
  }

  async enrollCourse(courseId, enrollmentData) {
    try {
      const response = await apiService.post(`/v1/public/courses/${courseId}/enroll`, enrollmentData);
      return response.data || response;
    } catch (error) {
      console.warn('Failed to enroll in course:', error);
      throw error;
    }
  }

  // Testimonials
  async getTestimonials() {
    try {
      const response = await apiService.get('/testimonials');
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch testimonials:', error);
      return [];
    }
  }

  // Team
  async getTeam() {
    try {
      const response = await apiService.get('/team');
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch team:', error);
      return [];
    }
  }

  // Portfolio
  async getPortfolio() {
    try {
      const response = await apiService.get('/portfolio');
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch portfolio:', error);
      return [];
    }
  }

  // Products
  async getProducts() {
    try {
      const response = await apiService.get('/products');
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch products:', error);
      return [];
    }
  }

  async getProduct(slug) {
    try {
      const response = await apiService.get(`/products/${slug}`);
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch product:', error);
      return null;
    }
  }

  // Tenders
  async getTenders() {
    try {
      const response = await apiService.get('/tenders');
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch tenders:', error);
      return [];
    }
  }

  async getTender(slug) {
    try {
      const response = await apiService.get(`/tenders/${slug}`);
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch tender:', error);
      return null;
    }
  }

  // Jobs
  async getJobs() {
    try {
      const response = await apiService.get('/jobs');
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch jobs:', error);
      return [];
    }
  }

  async getJob(slug) {
    try {
      const response = await apiService.get(`/jobs/${slug}`);
      return response.data || response;
    } catch (error) {
      console.warn('Failed to fetch job:', error);
      return null;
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