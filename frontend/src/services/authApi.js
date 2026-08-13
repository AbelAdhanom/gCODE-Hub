import { apiService, USE_MOCK } from './api.js';

const ADMIN_CREDENTIALS_KEY = 'gcode_admin_credentials';
const REGISTERED_USERS_KEY = 'gcode_registered_users';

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
    this.token = localStorage.getItem('auth_token');
  }

  getDemoAccounts() {
    const admin = getAdminCredentials();
    const registered = readJson(REGISTERED_USERS_KEY, []);
    return [
      { ...admin, id: 'admin' },
      ...DEMO_USERS.map((u, i) => ({ ...u, id: `demo-${i}` })),
      ...registered.map((u, i) => ({ ...u, id: `registered-${i}` })),
    ];
  }

  async login(email, password) {
    const normalizedEmail = String(email).trim().toLowerCase();
    const admin = getAdminCredentials();
    const registered = readJson(REGISTERED_USERS_KEY, []);
    const localUser = [admin, ...DEMO_USERS, ...registered]
      .find(u => u.email.toLowerCase() === normalizedEmail && u.password === password);

    if (localUser) {
      const safeUser = { email: localUser.email, role: localUser.role, name: localUser.name };
      const token = btoa(JSON.stringify({ userId: safeUser.email, role: safeUser.role, iat: Date.now() }));
      this.token = token;
      this.currentUser = safeUser;
      localStorage.setItem('auth_token', token);
      localStorage.setItem('current_user', JSON.stringify(safeUser));
      return { user: safeUser, token };
    }

    if (!USE_MOCK) {
      try {
        const response = await apiService.post('/auth/login', { email: normalizedEmail, password });
        this.token = response.token;
        this.currentUser = response.user;
        localStorage.setItem('auth_token', response.token);
        localStorage.setItem('current_user', JSON.stringify(response.user));
        return response;
      } catch {
        // Fall through to the same friendly error below.
      }
    }

    throw new Error('Invalid email or password.');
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
    if (existing) throw new Error('An account with this Google email already exists. Please sign in with Google instead.');

    const newUser = { name, email, role: 'user', provider: 'google', googleId };
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify([...users, newUser]));
    return { user: { name, email, role: 'user', picture: profile.picture || '' } };
  }

  async loginWithGoogle(profile) {
    const email = String(profile?.email || '').trim().toLowerCase();
    const name = String(profile?.name || 'Google User').trim();
    const googleId = String(profile?.googleId || '').trim();

    if (!email || !googleId) throw new Error('Google did not return a valid account.');
    if (email === getAdminCredentials().email.toLowerCase()) {
      throw new Error('The administrator account must sign in with its administrator credentials.');
    }

    const users = readJson(REGISTERED_USERS_KEY, []);
    const existing = users.find(u => u.email.toLowerCase() === email);
    const user = existing
      ? { ...existing, name: existing.name || name, googleId: existing.googleId || googleId, provider: existing.provider || 'google' }
      : { name, email, role: 'user', provider: 'google', googleId };

    if (!existing) localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify([...users, user]));

    const safeUser = { email: user.email, role: 'user', name: user.name, picture: profile.picture || '' };
    const token = btoa(JSON.stringify({ userId: safeUser.email, role: safeUser.role, provider: 'google', iat: Date.now() }));
    this.token = token;
    this.currentUser = safeUser;
    localStorage.setItem('auth_token', token);
    localStorage.setItem('current_user', JSON.stringify(safeUser));
    return { user: safeUser, token };
  }

  async register(userData) {
    const { name, email, password } = userData;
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

    // Keep registration usable without a backend. If a real backend is
    // enabled later, this local store can be replaced by the API call.
    const newUser = { name: name.trim(), email: normalizedEmail, password, role: 'user' };
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify([...users, newUser]));
    return { user: { name: newUser.name, email: newUser.email, role: newUser.role } };
  }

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
      localStorage.setItem('current_user', JSON.stringify(this.currentUser));
    }
    return { user: this.currentUser };
  }

  getAdminCredentials() {
    return getAdminCredentials();
  }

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
    localStorage.removeItem('auth_token');
    localStorage.removeItem('current_user');
  }

  getCurrentUser() {
    if (!this.currentUser) {
      this.currentUser = readJson('current_user', null);
    }
    return this.currentUser;
  }

  getToken() {
    if (!this.token) this.token = localStorage.getItem('auth_token');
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
