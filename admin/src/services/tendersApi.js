import { API_BASE_URL } from './api';

const getAuthToken = () => {
  const token = localStorage.getItem('auth_token') || localStorage.getItem('admin_auth_token') || '';
  // Remove Bearer prefix if it exists, as we add it in the Authorization header
  return token.replace('Bearer ', '').trim();
};

export const tendersApi = {
  // Get all tenders (admin)
  async getAllTenders(params = {}) {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders?${queryParams}`, {
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });
    if (!response.ok) throw new Error('Failed to fetch tenders');
    return response.json();
  },

  // Get tender by ID (admin)
  async getTenderById(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders/${id}`, {
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });
    if (!response.ok) throw new Error('Failed to fetch tender');
    return response.json();
  },

  // Get proposals for a tender
  async getProposalsByTender(tenderId) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders/${tenderId}/proposals`, {
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });
    if (!response.ok) throw new Error('Failed to fetch proposals');
    return response.json();
  },

  // Create new tender
  async createTender(tender) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAuthToken()}`,
      },
      body: JSON.stringify(tender),
    });
    if (!response.ok) throw new Error('Failed to create tender');
    return response.json();
  },

  // Update tender
  async updateTender(id, tender) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAuthToken()}`,
      },
      body: JSON.stringify(tender),
    });
    if (!response.ok) throw new Error('Failed to update tender');
    return response.json();
  },

  // Publish tender
  async publishTender(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders/${id}/publish`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });
    if (!response.ok) throw new Error('Failed to publish tender');
    return response.json();
  },

  // Close tender
  async closeTender(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders/${id}/close`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });
    if (!response.ok) throw new Error('Failed to close tender');
    return response.json();
  },

  // Award tender to a bidder
  async awardTender(id, winnerData = {}) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders/${id}/award`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAuthToken()}`,
      },
      body: JSON.stringify(winnerData),
    });
    if (!response.ok) throw new Error('Failed to award tender');
    return response.json();
  },

  // Delete tender
  async deleteTender(id) {
    const response = await fetch(`${API_BASE_URL}/v1/admin/tenders/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });
    if (!response.ok) {
      let errMsg = 'Failed to delete tender';
      try {
        const errorData = await response.json();
        errMsg = errorData.message || errMsg;
      } catch (e) {}
      throw new Error(errMsg);
    }
    return response.json();
  },

  // Bulk delete tenders
  async bulkDeleteTenders(ids) {
    if (!ids || ids.length === 0) return { success: true };
    try {
      const response = await fetch(`${API_BASE_URL}/v1/admin/tenders/bulk-delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: JSON.stringify({ ids }),
      });
      if (response.ok) {
        return response.json();
      }
    } catch (e) {
      // Fallback below
    }

    // Fallback: delete sequentially / concurrently
    await Promise.all(ids.map(id => this.deleteTender(id)));
    return { success: true };
  },
};
