import { apiService } from './api.js';

export const consultationsApi = {
  // Get all consultations (admin) - these are the consultancy requests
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
  
  // Get consultation applications (admin) - this now gets the same as getAll since we're using the same table
  getApplications: () => apiService.get('/v1/admin/consultations'),
  
  // Get consultation application by ID (admin)
  getApplicationById: (id) => apiService.get(`/v1/admin/consultations/${id}`),
  
  // Update consultation application status (admin)
  updateApplicationStatus: (data) => apiService.patch('/v1/admin/consultations/status', data),
  
  // Delete consultation application (admin)
  deleteApplication: (id) => apiService.delete(`/v1/admin/consultations/${id}`),
};
