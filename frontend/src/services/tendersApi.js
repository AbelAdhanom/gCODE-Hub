import { API_BASE_URL } from './api';

export const tendersApi = {
  // Public endpoints
  async getPublishedTenders(params = {}) {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/v1/public/tenders?${queryParams}`);
    if (!response.ok) throw new Error('Failed to fetch tenders');
    return response.json();
  },

  async getTenderBySlug(slug) {
    const response = await fetch(`${API_BASE_URL}/v1/public/tenders/${slug}`);
    if (!response.ok) throw new Error('Failed to fetch tender');
    return response.json();
  },

  async submitProposal(id, proposalData) {
    const response = await fetch(`${API_BASE_URL}/v1/public/tenders/${id}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(proposalData),
    });
    if (!response.ok) throw new Error('Failed to submit proposal');
    return response.json();
  },

  // Admin endpoints
  async getAllTenders(params = {}) {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders?${queryParams}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    });
    if (!response.ok) throw new Error('Failed to fetch tenders');
    return response.json();
  },

  async getTenderById(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    });
    if (!response.ok) throw new Error('Failed to fetch tender');
    return response.json();
  },

  async getProposalsByTender(tenderId) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders/${tenderId}/proposals`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    });
    if (!response.ok) throw new Error('Failed to fetch proposals');
    return response.json();
  },

  async createTender(tender) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
      },
      body: JSON.stringify(tender),
    });
    if (!response.ok) throw new Error('Failed to create tender');
    return response.json();
  },

  async updateTender(id, tender) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
      },
      body: JSON.stringify(tender),
    });
    if (!response.ok) throw new Error('Failed to update tender');
    return response.json();
  },

  async publishTender(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders/${id}/publish`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    });
    if (!response.ok) throw new Error('Failed to publish tender');
    return response.json();
  },

  async closeTender(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders/${id}/close`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    });
    if (!response.ok) throw new Error('Failed to close tender');
    return response.json();
  },

  async deleteTender(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
    });
    if (!response.ok) throw new Error('Failed to delete tender');
    return response.json();
  },

  buildParams(filters) {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.status) params.status = filters.status;
    if (filters.sortBy) params.sortBy = filters.sortBy;
    if (filters.sortOrder) params.sortOrder = filters.sortOrder;
    if (filters.page) params.page = filters.page;
    if (filters.limit) params.limit = filters.limit;
    return params;
  },
};
