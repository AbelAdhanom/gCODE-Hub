import { apiService } from './api';

function parsePrice(value) {
  if (value == null || value === '') return undefined;
  if (typeof value === 'number') return value;
  const match = String(value).match(/[\d,]+(?:\.\d+)?/);
  return match ? parseFloat(match[0].replace(/,/g, '')) : undefined;
}

export class ServicesApiService {
  async getAll(query = {}) {
    const params = new URLSearchParams();
    if (query.search) params.append('search', query.search);
    if (query.serviceType) params.append('serviceType', query.serviceType);
    if (query.status) params.append('status', query.status);
    if (query.featured !== undefined) params.append('featured', query.featured);
    if (query.page) params.append('page', query.page);
    if (query.limit) params.append('limit', query.limit);

    const endpoint = `/v1/admin/services${params.toString() ? '?' + params.toString() : ''}`;
    return apiService.get(endpoint);
  }

  async getById(id) {
    return apiService.get(`/v1/admin/services/${id}`);
  }

  async create(data) {
    const payload = {
      name: data.title,
      slug: data.title.toLowerCase().replace(/\s+/g, '-'),
      description: data.description,
      price: parsePrice(data.price),
      currency: 'ETB',
      duration: data.duration.trim(),
      targetAudience: data.targetAudience?.trim() || undefined,
      categoryId: data.categoryId || undefined,
      tags: data.tags ? data.tags.split(',').map(t => t.trim()) : [],
      isPublished: data.status === 'published' || data.status !== 'draft', // Default to published if not explicitly draft
      isArchived: false,
    };
    return apiService.post('/v1/admin/services', payload);
  }

  async update(id, data) {
    const payload = {
      name: data.title,
      description: data.description,
      price: parsePrice(data.price),
      currency: 'ETB',
      duration: data.duration.trim(),
      targetAudience: data.targetAudience?.trim() || undefined,
      categoryId: data.categoryId || undefined,
      tags: data.tags ? data.tags.split(',').map(t => t.trim()) : [],
      isPublished: data.status === 'published' || data.status !== 'draft',
      isArchived: false,
    };
    return apiService.patch(`/v1/admin/services/${id}`, payload);
  }

  async delete(id) {
    return apiService.delete(`/v1/admin/services/${id}`);
  }

  async archive(id) {
    return apiService.patch(`/v1/admin/services/${id}/archive`, {});
  }

  async setPublished(id, isPublished) {
    return apiService.patch(`/v1/admin/services/${id}/publish`, { isPublished });
  }

  // Training applications
  async getTrainingApplications() {
    return apiService.get('/v1/admin/training-applications');
  }

  async getTrainingApplicationById(id) {
    return apiService.get(`/v1/admin/training-applications/${id}`);
  }

  async updateTrainingApplicationStatus(data) {
    return apiService.patch('/v1/admin/training-applications/status', data);
  }

  async deleteTrainingApplication(id) {
    return apiService.delete(`/v1/admin/training-applications/${id}`);
  }

  async applyForTraining(serviceId, applicationData) {
    return apiService.post('/v1/public/training-applications', {
      serviceId,
      ...applicationData
    });
  }
}

export const servicesApi = new ServicesApiService();
