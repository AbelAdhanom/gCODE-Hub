import { apiService } from './api.js';

export const consultationsApi = {
  // Get all consultations (admin)
  getAll: () => apiService.get('/v1/admin/consultations'),
  
  // Get consultation by ID (admin)
  getById: (id) => apiService.get(`/v1/admin/consultations/${id}`),
  
  // Create consultation (admin)
  create: (data) => apiService.post('/v1/admin/consultations', data),
  
  // Update consultation (admin)
  update: (id, data) => apiService.patch(`/v1/admin/consultations/${id}`, data),
  
  // Delete consultation (admin)
  delete: (id) => apiService.delete(`/v1/admin/consultations/${id}`),
  
  // Update consultation status (admin)
  updateStatus: (data) => apiService.patch('/v1/admin/consultations/status', data),
};
