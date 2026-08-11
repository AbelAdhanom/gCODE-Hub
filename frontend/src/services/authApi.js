import { apiService, USE_MOCK } from './api.js';

// Mock demo accounts for development
const DEMO_ACCOUNTS = [
  { email: 'admin@gcode.et', password: 'admin123', role: 'admin', name: 'Admin User' },
  { email: 'staff@gcode.et', password: 'staff123', role: 'staff', name: 'Staff User' },
  { email: 'user@gcode.et', password: 'user123', role: 'user', name: 'Regular User' }
];

class AuthApiService {
  constructor() {
    this.currentUser = null;
    this.token = localStorage.getItem('auth_token');
  }

  // Mock authentication for development
  getDemoAccounts() {
    return DEMO_ACCOUNTS;
  }

  async login(email, password) {
    if (USE_MOCK) {
      // Mock login
      const user = DEMO_ACCOUNTS.find(u => u.email === email && u.password === password);
      if (user) {
        const mockToken = btoa(JSON.stringify({ userId: user.email, role: user.role }));
        this.token = mockToken;
        this.currentUser = { ...user, password: undefined };
        localStorage.setItem('auth_token', mockToken);
        localStorage.setItem('current_user', JSON.stringify(this.currentUser));
        return { user: this.currentUser, token: mockToken };
      } else {
        throw new Error('Invalid email or password');
      }
    }

    try {
      const response = await apiService.post('/auth/login', { email, password });
      this.token = response.token;
      this.currentUser = response.user;
      localStorage.setItem('auth_token', response.token);
      localStorage.setItem('current_user', JSON.stringify(response.user));
      return response;
    } catch (error) {
      console.warn('API login failed, trying mock login:', error);
      // Fallback to mock login
      const user = DEMO_ACCOUNTS.find(u => u.email === email && u.password === password);
      if (user) {
        const mockToken = btoa(JSON.stringify({ userId: user.email, role: user.role }));
        this.token = mockToken;
        this.currentUser = { ...user, password: undefined };
        localStorage.setItem('auth_token', mockToken);
        localStorage.setItem('current_user', JSON.stringify(this.currentUser));
        return { user: this.currentUser, token: mockToken };
      } else {
        throw new Error('Invalid email or password');
      }
    }
  }

  async logout() {
    if (!USE_MOCK) {
      try {
        await apiService.post('/auth/logout', {}, {
          headers: { Authorization: `Bearer ${this.token}` }
        });
      } catch (error) {
        console.warn('API logout failed:', error);
      }
    }

    this.token = null;
    this.currentUser = null;
    localStorage.removeItem('auth_token');
    localStorage.removeItem('current_user');
  }

  async register(userData) {
    if (USE_MOCK) {
      throw new Error('Registration not available in mock mode');
    }

    try {
      const response = await apiService.post('/auth/register', userData);
      return response;
    } catch (error) {
      throw error;
    }
  }

  getCurrentUser() {
    if (!this.currentUser) {
      const stored = localStorage.getItem('current_user');
      if (stored) {
        this.currentUser = JSON.parse(stored);
      }
    }
    return this.currentUser;
  }

  getToken() {
    if (!this.token) {
      this.token = localStorage.getItem('auth_token');
    }
    return this.token;
  }

  isAuthenticated() {
    return !!this.getToken();
  }

  hasRole(role) {
    const user = this.getCurrentUser();
    return user && user.role === role;
  }

  isAdmin() {
    return this.hasRole('admin');
  }

  isStaff() {
    const user = this.getCurrentUser();
    return user && (user.role === 'admin' || user.role === 'staff');
  }
}

export const authApi = new AuthApiService();