import { apiService } from './api';

export const communicationsApi = {
  getAll: () => apiService.get('/v1/admin/communications'),
  getById: (id) => apiService.get(`/v1/admin/communications/${id}`),
  reply: (id, message) => apiService.post(`/v1/admin/communications/${id}/reply`, { message }),
  updateStatus: (id, status) => apiService.patch(`/v1/admin/communications/${id}/status`, { status }),
};
