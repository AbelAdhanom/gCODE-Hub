import { API_BASE_URL } from './api';

export const applicantsApi = {
  // Get all applicants for a vacancy
  async getApplicantsByVacancy(vacancyId, params = {}) {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${vacancyId}/applicants?${queryParams}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    });
    if (!response.ok) throw new Error('Failed to fetch applicants');
    return response.json();
  },

  // Get pipeline statistics
  async getPipelineStats(vacancyId) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${vacancyId}/applicants/stats`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    });
    if (!response.ok) throw new Error('Failed to fetch statistics');
    return response.json();
  },

  // Get single applicant
  async getApplicantById(vacancyId, applicantId) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${vacancyId}/applicants/${applicantId}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    });
    if (!response.ok) throw new Error('Failed to fetch applicant');
    return response.json();
  },

  // Update pipeline stage
  async updatePipelineStage(vacancyId, applicantId, stage, notes) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${vacancyId}/applicants/${applicantId}/stage`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
      },
      body: JSON.stringify({ stage, notes }),
    });
    if (!response.ok) throw new Error('Failed to update stage');
    return response.json();
  },

  // Update rating
  async updateRating(vacancyId, applicantId, rating) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${vacancyId}/applicants/${applicantId}/rating`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
      },
      body: JSON.stringify({ rating }),
    });
    if (!response.ok) throw new Error('Failed to update rating');
    return response.json();
  },

  // Add note
  async addNote(vacancyId, applicantId, note) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${vacancyId}/applicants/${applicantId}/note`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
      },
      body: JSON.stringify({ note }),
    });
    if (!response.ok) throw new Error('Failed to add note');
    return response.json();
  },

  // Schedule interview
  async scheduleInterview(vacancyId, applicantId, interviewDate) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${vacancyId}/applicants/${applicantId}/interview`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
      },
      body: JSON.stringify({ interviewDate }),
    });
    if (!response.ok) throw new Error('Failed to schedule interview');
    return response.json();
  },

  // Delete applicant
  async deleteApplicant(vacancyId, applicantId) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${vacancyId}/applicants/${applicantId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    });
    if (!response.ok) throw new Error('Failed to delete applicant');
    return response.json();
  },

  buildParams(filters) {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.pipelineStage) params.pipelineStage = filters.pipelineStage;
    if (filters.status) params.status = filters.status;
    if (filters.sortBy) params.sortBy = filters.sortBy;
    if (filters.sortOrder) params.sortOrder = filters.sortOrder;
    if (filters.page) params.page = filters.page;
    if (filters.limit) params.limit = filters.limit;
    return params;
  },
};
