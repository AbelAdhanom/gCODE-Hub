const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3002/api';

export { API_BASE_URL };

export class ApiService {
  async get(endpoint) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('admin_auth_token') || ''}`,
      },
    });
    if (!response.ok) throw new Error(`API error ${response.status}: ${await this.getErrorMessage(response)}`);
    return await response.json();
  }

  async post(endpoint, data) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('admin_auth_token') || ''}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`API error ${response.status}: ${await this.getErrorMessage(response)}`);
    return await response.json();
  }

  async put(endpoint, data) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('admin_auth_token') || ''}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`API error ${response.status}: ${await this.getErrorMessage(response)}`);
    return await response.json();
  }

  async patch(endpoint, data) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('admin_auth_token') || ''}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`API error ${response.status}: ${await this.getErrorMessage(response)}`);
    return await response.json();
  }

  async delete(endpoint) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('admin_auth_token') || ''}`,
      },
    });
    if (!response.ok) throw new Error(`API error ${response.status}: ${await this.getErrorMessage(response)}`);
    return await response.json();
  }

  async getErrorMessage(response) {
    const fallback = response.statusText || 'Request failed';
    try {
      const payload = await response.json();
      if (Array.isArray(payload?.message)) return payload.message.join(', ');
      return payload?.message || fallback;
    } catch {
      return fallback;
    }
  }
}

export const apiService = new ApiService();
