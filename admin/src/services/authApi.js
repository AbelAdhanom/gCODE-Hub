const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';
const AUTH_TOKEN_KEY = 'admin_auth_token';
const CURRENT_USER_KEY = 'admin_current_user';

class AuthApiService {
  async login(email, password) {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message = Array.isArray(data?.message)
        ? data.message.join(', ')
        : data?.message || 'Invalid email or password.';
      throw new Error(message);
    }

    this._saveSession(data.user, data.token);
    return { user: data.user, token: data.token };
  }

  async register(userData) {
    const { confirmPassword, ...payload } = userData;
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const msg = Array.isArray(data?.message) ? data.message.join(', ') : (data?.message || 'Registration failed');
      throw new Error(msg);
    }
    return data;
  }

  async loginWithGoogle(credential) {
    const response = await fetch(`${API_BASE}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = Array.isArray(data?.message)
        ? data.message.join(', ')
        : data?.message || 'Google sign-in failed.';
      throw new Error(message);
    }
    this._saveSession(data.user, data.token);
    return { user: data.user, token: data.token };
  }

  async registerWithGoogle(profile) {
    return this.loginWithGoogle(profile.credential);
  }

  async requestPasswordReset(email) {
    const response = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, portal: 'admin' }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = Array.isArray(data?.message)
        ? data.message.join(', ')
        : data?.message || 'Could not send the reset email.';
      throw new Error(message);
    }
    return data;
  }

  async verifyOtp(email, otp) {
    const response = await fetch(`${API_BASE}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = Array.isArray(data?.message)
        ? data.message.join(', ')
        : data?.message || 'Invalid or expired verification code.';
      throw new Error(message);
    }
    return data;
  }

  async resetPassword(tokenOrPayload, password) {
    const payload =
      typeof tokenOrPayload === 'object' && tokenOrPayload !== null
        ? tokenOrPayload
        : { token: tokenOrPayload, password };
    const response = await fetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = Array.isArray(data?.message)
        ? data.message.join(', ')
        : data?.message || 'Could not reset the password.';
      throw new Error(message);
    }
    return data;
  }

  async updateAdminCredentials(credentials) {
    try {
      const response = await fetch(`${API_BASE}/auth/me/credentials`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getToken()}`,
        },
        body: JSON.stringify(credentials),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message = Array.isArray(data?.message)
          ? data.message.join(', ')
          : data?.message || 'Failed to update account settings.';
        throw new Error(message);
      }
      this._saveSession(data.user, this.getToken());
      return data;
    } catch (err) {
      throw new Error(err.message || 'Failed to update credentials');
    }
  }

  async logout() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(CURRENT_USER_KEY);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
  }

  async getMe() {
    try {
      const response = await fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${this.getToken() || ''}` },
      });

      if (!response.ok) {
        throw new Error(`Session validation failed: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('getMe API call failed:', error);
      // If the backend is unreachable, clear the session
      throw error;
    }
  }

  _saveSession(user, token) {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  }

  getCurrentUser() {
    try {
      const user = localStorage.getItem(CURRENT_USER_KEY);
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  }

  getToken() {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  }
}

export const authApi = new AuthApiService();
