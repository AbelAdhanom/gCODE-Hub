import { apiService } from './api';

export const vacanciesApi = {
  // Public endpoints
  async getPublishedVacancies(params = {}) {
    const queryParams = new URLSearchParams(params).toString();
    return apiService.get(`/v1/public/vacancies?${queryParams}`);
  },

  async getVacancyBySlug(slug) {
    return apiService.get(`/v1/public/vacancies/${slug}`);
  },

  async applyForVacancy(id, applicationData) {
    return apiService.post(`/v1/public/vacancies/${id}/apply`, applicationData);
  },

  // Admin endpoints
  async getAllVacancies(params = {}) {
    const queryParams = new URLSearchParams(params).toString();
    const token = localStorage.getItem('auth_token');
    return apiService.get(`/v1/admin/vacancies?${queryParams}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  },

  async getVacancyById(id) {
    const token = localStorage.getItem('auth_token');
    return apiService.get(`/v1/admin/vacancies/${id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  },

  async createVacancy(vacancy) {
    const token = localStorage.getItem('auth_token');
    return apiService.post('/v1/admin/vacancies', vacancy, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  },

  async updateVacancy(id, vacancy) {
    const token = localStorage.getItem('auth_token');
    return apiService.patch(`/v1/admin/vacancies/${id}`, vacancy, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  },

  async publishVacancy(id) {
    const token = localStorage.getItem('auth_token');
    return apiService.patch(`/v1/admin/vacancies/${id}/publish`, undefined, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  },

  async closeVacancy(id) {
    const token = localStorage.getItem('auth_token');
    return apiService.patch(`/v1/admin/vacancies/${id}/close`, undefined, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  },

  async deleteVacancy(id) {
    const token = localStorage.getItem('auth_token');
    return apiService.delete(`/v1/admin/vacancies/${id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  },

  buildParams(filters) {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.status) params.status = filters.status;
    if (filters.department) params.department = filters.department;
    if (filters.categoryId) params.categoryId = filters.categoryId;
    if (filters.sortBy) params.sortBy = filters.sortBy;
    if (filters.sortOrder) params.sortOrder = filters.sortOrder;
    if (filters.page) params.page = filters.page;
    if (filters.limit) params.limit = filters.limit;
    return params;
  },
};
