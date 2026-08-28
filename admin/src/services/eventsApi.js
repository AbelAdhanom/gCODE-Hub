import { apiService } from './api';

export const eventsApi = {
  getAll: () => apiService.get('/v1/admin/content/events'),
  getById: (id) => apiService.get(`/v1/admin/content/events/${id}`),
  create: (data) => apiService.post('/v1/admin/content/events', data),
  update: (id, data) => apiService.patch(`/v1/admin/content/events/${id}`, data),
  delete: (id) => apiService.delete(`/v1/admin/content/events/${id}`),
};
