import apiService from './api';

export const newsApi = {
  getAll: () => apiService.get('/news'),
  getById: (id) => apiService.get(`/news/${id}`),
  create: (data) => apiService.post('/news', data),
  update: (id, data) => apiService.put(`/news/${id}`, data),
  delete: (id) => apiService.delete(`/news/${id}`),
};
