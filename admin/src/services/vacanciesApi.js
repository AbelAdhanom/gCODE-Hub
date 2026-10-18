import { API_BASE_URL } from './api';

const getAuthToken = () => {
  const token = localStorage.getItem('auth_token') || localStorage.getItem('admin_auth_token') || '';
  return token.replace('Bearer ', '').trim();
};

export const vacanciesApi = {
  async getAll(params = {}) {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies${queryParams ? `?${queryParams}` : ''}`, {
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });
    if (!response.ok) throw new Error(`Failed to fetch vacancies (${response.status})`);
    return response.json();
  },

  async getInternships(params = {}) {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/internships${queryParams ? `?${queryParams}` : ''}`, {
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });
    if (!response.ok) throw new Error(`Failed to fetch internships (${response.status})`);
    return response.json();
  },

  async getVacancyById(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${id}`, {
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });
    if (!response.ok) throw new Error('Failed to fetch vacancy');
    return response.json();
  },

  async createVacancy(vacancy) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAuthToken()}`,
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
        Authorization: `Bearer ${getAuthToken()}`,
      },
      body: JSON.stringify(vacancy),
    });
    if (!response.ok) throw new Error('Failed to update vacancy');
    return response.json();
  },

  async publishVacancy(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${id}/publish`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });
    if (!response.ok) throw new Error('Failed to publish vacancy');
    return response.json();
  },

  async closeVacancy(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${id}/close`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });
    if (!response.ok) throw new Error('Failed to close vacancy');
    return response.json();
  },

  async deleteVacancy(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });
    if (!response.ok) throw new Error('Failed to delete vacancy');
    return response.json();
  },

  async updateApplicantStatus(applicantId, status, notes) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/${applicantId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAuthToken()}`,
      },
      body: JSON.stringify({ status, ...(notes ? { notes } : {}) }),
    });
    if (!response.ok) throw new Error(`Failed to update application status (${response.status})`);
    return response.json();
  },

  async setDraftVacancy(id) {
    return this.updateVacancy(id, { status: 'draft' });
  },

  async deleteApplicant(applicantId) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/${applicantId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });
    if (!response.ok) throw new Error(`Failed to delete applicant (${response.status})`);
    return response.json();
  },
};
