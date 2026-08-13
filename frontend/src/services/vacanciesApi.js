import { API_BASE_URL } from './api';

export const vacanciesApi = {
  // Public endpoints
  async getPublishedVacancies(params = {}) {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/v1/public/vacancies?${queryParams}`);
    if (!response.ok) throw new Error('Failed to fetch vacancies');
    return response.json();
  },

  async getVacancyBySlug(slug) {
    const response = await fetch(`${API_BASE_URL}/v1/public/vacancies/${slug}`);
    if (!response.ok) throw new Error('Failed to fetch vacancy');
    return response.json();
  },

  async applyForVacancy(id, applicationData) {
    const response = await fetch(`${API_BASE_URL}/v1/public/vacancies/${id}/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(applicationData),
    });
    if (!response.ok) throw new Error('Failed to submit application');
    return response.json();
  },

  // Admin endpoints
  async getAllVacancies(params = {}) {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies?${queryParams}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    });
    if (!response.ok) throw new Error('Failed to fetch vacancies');
    return response.json();
  },

  async getVacancyById(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    });
    if (!response.ok) throw new Error('Failed to fetch vacancy');
    return response.json();
  },

  async createVacancy(vacancy) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
      },
      body: JSON.stringify(vacancy),
    });
    if (!response.ok) throw new Error('Failed to create vacancy');
    return response.json();
  },

  async updateVacancy(id, vacancy) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
      },
      body: JSON.stringify(vacancy),
    });
    if (!response.ok) throw new Error('Failed to update vacancy');
    return response.json();
  },

  async publishVacancy(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${id}/publish`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    });
    if (!response.ok) throw new Error('Failed to publish vacancy');
    return response.json();
  },

  async closeVacancy(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${id}/close`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    });
    if (!response.ok) throw new Error('Failed to close vacancy');
    return response.json();
  },

  async deleteVacancy(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    });
    if (!response.ok) throw new Error('Failed to delete vacancy');
    return response.json();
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
