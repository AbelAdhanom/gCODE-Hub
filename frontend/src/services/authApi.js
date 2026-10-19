import { apiService } from './api.js';

const AUTH_TOKEN_KEY = 'auth_token';
const CURRENT_USER_KEY = 'current_user';

class AuthApiService {
  constructor() {
    localStorage.removeItem('gcode_admin_credentials');
    localStorage.removeItem('gcode_registered_users');
    this.currentUser = null;
    this.token = localStorage.getItem(AUTH_TOKEN_KEY);
  }

  async login(email, password) {
    const response = await apiService.post('/auth/login', { email, password });
    const user = this._normalizeUser(response.user);
    this._saveSession(user, response.token);
    return { user, token: response.token };
  }

  async register(userData) {
    const { confirmPassword, ...payload } = userData;
    const response = await apiService.post('/auth/register', payload);
    return { user: this._normalizeUser(response.user), token: response.token };
  }

  async loginWithGoogle(profile) {
    if (!profile?.credential) throw new Error('Google did not return a valid sign-in credential.');
    const response = await apiService.post('/auth/google', { credential: profile.credential });
    const user = this._normalizeUser(response.user);
    this._saveSession(user, response.token);
    return { user, token: response.token };
  }

  async registerWithGoogle(profile) {
    return this.loginWithGoogle(profile);
  }

  async requestPasswordReset(email) {
    return apiService.post('/auth/forgot-password', { email, portal: 'public' });
  }

  async verifyOtp(email, otp) {
    return apiService.post('/auth/verify-otp', { email, otp });
  }

  async resetPassword(tokenOrPayload, password) {
    const payload =
      typeof tokenOrPayload === 'object' && tokenOrPayload !== null
        ? tokenOrPayload
        : { token: tokenOrPayload, password };
    return apiService.post('/auth/reset-password', payload);
  }

  async logout() {
    this.token = null;
    this.currentUser = null;
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(CURRENT_USER_KEY);
  }

  _saveSession(user, token) {
    this.token = token;
    this.currentUser = user;
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  }

  _normalizeUser(user) {
    return {
      id: user.id,
      email: user.email,
      name: user.name || user.fullName || user.email,
      role: user.role || 'learner',
      picture: user.picture || null,
    };
  }

  getCurrentUser() {
    if (!this.currentUser) {
      try {
        const stored = localStorage.getItem(CURRENT_USER_KEY);
        this.currentUser = stored ? JSON.parse(stored) : null;
      } catch {
        this.currentUser = null;
      }
    }
    return this.currentUser;
  }

  getToken() {
    if (!this.token) this.token = localStorage.getItem(AUTH_TOKEN_KEY);
    return this.token;
  }

  isAuthenticated() {
    return !!this.getToken() && !!this.getCurrentUser();
  }

  hasRole(role) {
    return this.getCurrentUser()?.role === role;
  }

  isAdmin() {
    return this.hasRole('admin');
  }
}

export const authApi = new AuthApiService();
