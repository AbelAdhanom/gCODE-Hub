import { apiService } from './api';

export const newsApi = {
  getAll: () => apiService.get('/v1/admin/content/news'),
  getById: (id) => apiService.get(`/v1/admin/content/news/${id}`),
  create: (data) => apiService.post('/v1/admin/content/news', data),
  update: (id, data) => apiService.patch(`/v1/admin/content/news/${id}`, data),
  delete: (id) => apiService.delete(`/v1/admin/content/news/${id}`),
};
