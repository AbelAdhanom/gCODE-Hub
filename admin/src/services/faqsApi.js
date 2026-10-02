import { apiService } from './api';

export const faqsApi = {
  getAll: () => apiService.get('/v1/admin/faqs'),
  getById: (id) => apiService.get(`/v1/admin/faqs/${id}`),
  create: (data) => apiService.post('/v1/admin/faqs', data),
  update: (id, data) => apiService.patch(`/v1/admin/faqs/${id}`, data),
  delete: (id) => apiService.delete(`/v1/admin/faqs/${id}`)
};
