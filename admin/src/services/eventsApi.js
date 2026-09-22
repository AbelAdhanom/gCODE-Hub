import { apiService } from './api';

const BASE_ENDPOINT = '/v1/admin/content/events';

export const eventsApi = {
  getAll: () => apiService.get(BASE_ENDPOINT),
  getById: (id) => apiService.get(`${BASE_ENDPOINT}/${id}`),
  create: (data) => apiService.post(BASE_ENDPOINT, data),
  update: (id, data) => apiService.patch(`${BASE_ENDPOINT}/${id}`, data),
  delete: (id) => apiService.delete(`${BASE_ENDPOINT}/${id}`),
};
