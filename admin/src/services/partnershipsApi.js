import { apiService } from './api';

export class PartnershipsApiService {
  async getAll(query = {}) {
    const params = new URLSearchParams();
    if (query.search) params.append('search', query.search);
    if (query.status) params.append('status', query.status);
    if (query.page) params.append('page', query.page);
    if (query.limit) params.append('limit', query.limit);

    const endpoint = `/v1/admin/partnerships${params.toString() ? '?' + params.toString() : ''}`;
    return apiService.get(endpoint);
  }

  async getById(id) {
    return apiService.get(`/v1/admin/partnerships/${id}`);
  }

  async create(data) {
    return apiService.post('/v1/admin/partnerships', data);
  }

  async update(id, data) {
    return apiService.patch(`/v1/admin/partnerships/${id}`, data);
  }

  async updateStatus(id, status) {
    return apiService.patch(`/v1/admin/partnerships/${id}/status`, { status });
  }

  async delete(id) {
    return apiService.delete(`/v1/admin/partnerships/${id}`);
  }
}

export const partnershipsApi = new PartnershipsApiService();
