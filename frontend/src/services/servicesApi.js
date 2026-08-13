import { apiService } from './api';

class ServicesApiService {
  constructor(apiService) {
    this.apiService = apiService;
  }

  // Public endpoints - no authentication
  async getAllServices(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.apiService.get(`/v1/public/services${queryString ? `?${queryString}` : ''}`);
  }

  async getServiceBySlug(slug) {
    return this.apiService.get(`/v1/public/services/${slug}`);
  }

  async getServiceTags() {
    return this.apiService.get('/v1/public/services/tags');
  }

  // Admin endpoints - requires authentication
  async createService(serviceData) {
    return this.apiService.post('/v1/admin/services', serviceData);
  }

  async updateService(serviceId, serviceData) {
    return this.apiService.put(`/v1/admin/services/${serviceId}`, serviceData);
  }

  async archiveService(serviceId) {
    return this.apiService.put(`/v1/admin/services/${serviceId}/archive`, {});
  }

  async deleteService(serviceId) {
    return this.apiService.delete(`/v1/admin/services/${serviceId}`);
  }

  // Helper to build query parameters
  buildParams(filters = {}) {
    const params = {};

    if (filters.search) params.search = filters.search;
    if (filters.categoryId) params.categoryId = filters.categoryId;
    if (filters.tags && filters.tags.length > 0) params.tags = filters.tags.join(',');
    if (filters.isPublished !== undefined) params.isPublished = filters.isPublished;
    if (filters.sortBy) params.sortBy = filters.sortBy;
    if (filters.sortOrder) params.sortOrder = filters.sortOrder;
    if (filters.page) params.page = filters.page;
    if (filters.limit) params.limit = filters.limit;

    return params;
  }
}

export const servicesApi = new ServicesApiService(apiService);
