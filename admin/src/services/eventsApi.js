import apiService from './api';

export const eventsApi = {
  getAll: () => apiService.get('/events'),
  getById: (id) => apiService.get(`/events/${id}`),
  create: (data) => apiService.post('/events', data),
  update: (id, data) => apiService.put(`/events/${id}`, data),
  delete: (id) => apiService.delete(`/events/${id}`),
};
