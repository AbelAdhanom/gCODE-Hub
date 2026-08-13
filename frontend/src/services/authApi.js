import { apiService, USE_MOCK } from './api.js';

const ADMIN_CREDENTIALS_KEY = 'gcode_admin_credentials';
const REGISTERED_USERS_KEY = 'gcode_registered_users';
const AUTH_TOKEN_KEY = 'auth_token';
const CURRENT_USER_KEY = 'current_user';

const DEFAULT_ADMIN = {
  email: 'admin@example.com',
  password: 'admin123',
  role: 'admin',
  name: 'Administrator',
};

const DEMO_USERS = [
  { email: 'user@gcode.et', password: 'user123', role: 'user', name: 'Regular User' },
];

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function getAdminCredentials() {
  const stored = readJson(ADMIN_CREDENTIALS_KEY, null);
  if (stored?.email && stored?.password) return { ...DEFAULT_ADMIN, ...stored };
  localStorage.setItem(ADMIN_CREDENTIALS_KEY, JSON.stringify(DEFAULT_ADMIN));
  return DEFAULT_ADMIN;
}

class AuthApiService {
  constructor() {
    this.currentUser = null;
    this.token = localStorage.getItem(AUTH_TOKEN_KEY);
  }

  // ─── Login ──────────────────────────────────────────────────
  async login(email, password) {
    try {
      const response = await apiService.post('/auth/login', { email, password });
      this._saveSession(response.user, response.token);
      return { user: this._normalizeUser(response.user), token: response.token };
    } catch (err) {
      // If server returned a clear error (e.g. Invalid email/password), throw it directly
      const isNetworkError = err.message?.includes('Failed to fetch') || err.message?.includes('NetworkError');
      if (!isNetworkError) {
        throw new Error(err.message || 'Invalid email or password.');
      }
      console.warn('[Auth] Backend unreachable, using fallback login.');
      return this._mockLogin(email, password);
    }
  }

  async _mockLogin(email, password) {
    const normalizedEmail = String(email).trim().toLowerCase();
    const admin = getAdminCredentials();
    const registered = readJson(REGISTERED_USERS_KEY, []);
    const localUser = [admin, ...DEMO_USERS, ...registered]
      .find(u => u.email.toLowerCase() === normalizedEmail && u.password === password);

    if (!localUser) {
      throw new Error('Invalid email or password.');
    }

    const safeUser = { email: localUser.email, role: localUser.role, name: localUser.name };
    const token = btoa(JSON.stringify({ userId: safeUser.email, role: safeUser.role, iat: Date.now() }));
    this._saveSession(safeUser, token);
    return { user: safeUser, token };
  }

  // ─── Register ───────────────────────────────────────────────
  async register(userData) {
    const { name, email, password } = userData;
    const normalizedEmail = String(email).trim().toLowerCase();

    try {
      const response = await apiService.post('/auth/register', {
        name: name.trim(),
        email: normalizedEmail,
        password,
      });
      const user = this._normalizeUser(response.user);
      if (response.token) {
        this._saveSession(user, response.token);
      }
      return { user, token: response.token };
    } catch (err) {
      const isNetworkError = err.message?.includes('Failed to fetch') || err.message?.includes('NetworkError');
      if (!isNetworkError) {
        throw new Error(err.message || 'Unable to create account.');
      }
      console.warn('[Auth] Backend unreachable for register.');
      return this._mockRegister(userData);
    }
  }

  async _mockRegister({ name, email, password }) {
    const normalizedEmail = String(email).trim().toLowerCase();

    if (!name?.trim() || !normalizedEmail || !password) {
      throw new Error('Name, email and password are required.');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    if (normalizedEmail === getAdminCredentials().email.toLowerCase()) {
      throw new Error('This email is reserved for the administrator.');
    }

    const users = readJson(REGISTERED_USERS_KEY, []);
    if (users.some(u => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with this email already exists.');
    }

    const newUser = { name: name.trim(), email: normalizedEmail, password, role: 'user' };
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify([...users, newUser]));
    return { user: { name: newUser.name, email: newUser.email, role: newUser.role } };
  }

  // ─── Google Auth ─────────────────────────────────────────────
  async loginWithGoogle(profile) {
    const email = String(profile?.email || '').trim().toLowerCase();
    const name = String(profile?.name || 'Google User').trim();
    const googleId = String(profile?.googleId || '').trim();

    if (!email || !googleId) throw new Error('Google did not return a valid account.');
    if (email === getAdminCredentials().email.toLowerCase()) {
      throw new Error('The administrator account must sign in with administrator credentials.');
    }

    const users = readJson(REGISTERED_USERS_KEY, []);
    const existing = users.find(u => u.email.toLowerCase() === email);
    const user = existing
      ? { ...existing, name: existing.name || name }
      : { name, email, role: 'user', provider: 'google', googleId };

    if (!existing) localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify([...users, user]));

    const safeUser = { email: user.email, role: 'user', name: user.name, picture: profile.picture || '' };
    const token = btoa(JSON.stringify({ userId: safeUser.email, role: safeUser.role, provider: 'google', iat: Date.now() }));
    this._saveSession(safeUser, token);
    return { user: safeUser, token };
  }

  async registerWithGoogle(profile) {
    const email = String(profile?.email || '').trim().toLowerCase();
    const name = String(profile?.name || 'Google User').trim();
    const googleId = String(profile?.googleId || '').trim();

    if (!email || !googleId) throw new Error('Google did not return a valid account.');
    if (email === getAdminCredentials().email.toLowerCase()) {
      throw new Error('The administrator account must use administrator credentials.');
    }

    const users = readJson(REGISTERED_USERS_KEY, []);
    const existing = users.find(u => u.email.toLowerCase() === email);
    if (existing) throw new Error('An account with this Google email already exists. Please sign in instead.');

    const newUser = { name, email, role: 'user', provider: 'google', googleId };
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify([...users, newUser]));
    return { user: { name, email, role: 'user', picture: profile.picture || '' } };
  }

  // ─── Admin credential update ──────────────────────────────────
  async updateAdminCredentials({ email, password }) {
    const current = getAdminCredentials();
    const nextEmail = String(email).trim().toLowerCase();
    const nextPassword = String(password);

    if (!nextEmail || !nextPassword) throw new Error('Email and password are required.');
    if (nextPassword.length < 6) throw new Error('Password must be at least 6 characters.');

    const next = { ...current, email: nextEmail, password: nextPassword };
    localStorage.setItem(ADMIN_CREDENTIALS_KEY, JSON.stringify(next));

    if (this.currentUser?.role === 'admin') {
      this.currentUser = { ...this.currentUser, email: nextEmail };
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(this.currentUser));
    }
    return { user: this.currentUser };
  }

  getAdminCredentials() {
    return getAdminCredentials();
  }

  // ─── Logout ──────────────────────────────────────────────────
  async logout() {
    if (!USE_MOCK && this.token) {
      try {
        await apiService.post('/auth/logout', {}, {
          headers: { Authorization: `Bearer ${this.token}` },
        });
      } catch {
        // Local logout still completes.
      }
    }
    this.token = null;
    this.currentUser = null;
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(CURRENT_USER_KEY);
  }

  // ─── Session helpers ──────────────────────────────────────────
  _saveSession(user, token) {
    const normalized = this._normalizeUser(user);
    this.token = token;
    this.currentUser = normalized;
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(normalized));
  }

  _normalizeUser(user) {
    return {
      id: user.id,
      email: user.email,
      name: user.name || user.fullName || user.email,
      role: user.role || 'user',
      picture: user.picture || null,
    };
  }

  getCurrentUser() {
    if (!this.currentUser) {
      this.currentUser = readJson(CURRENT_USER_KEY, null);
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
