import { api, USE_MOCK } from './api';
import { storage } from '../utils/storage';
import { sleep, generateToken } from '../utils/helpers';
import { ROLES, normalizeRole } from '../constants/roles';

// ---- Mock "database" seed (only used when VITE_USE_MOCK=true) ----
const DB_KEY = 'mock_users_db';
const RESET_TOKENS_KEY = 'mock_reset_tokens';

const DEMO_USERS = [
  {
    id: 'u1',
    name: 'Abel Adhanom',
    email: 'demo@example.com',
    password: 'Password123',
    role: ROLES.SYSADMIN,
    phone: '+251900097170',
    department: 'Engineering',
    location: 'Addis Ababa, Ethiopia',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'u2',
    name: 'Hanna Tesfaye',
    email: 'leader@example.com',
    password: 'Password123',
    role: ROLES.LEADER,
    phone: '+251911234567',
    department: 'Operations',
    location: 'Addis Ababa, Ethiopia',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'u3',
    name: 'Daniel Bekele',
    email: 'trainer@example.com',
    password: 'Password123',
    role: ROLES.TRAINER,
    phone: '+251922345678',
    department: 'Learning & Development',
    location: 'Addis Ababa, Ethiopia',
    createdAt: new Date().toISOString(),
  },
];

function seedDb() {
  let db = storage.get(DB_KEY);
  if (!db) {
    db = DEMO_USERS;
    storage.set(DB_KEY, db);
  }
  return db;
}

function saveDb(db) {
  storage.set(DB_KEY, db);
}

function toPublicUser(user) {
  if (!user) return null;
  const { password, ...publicUser } = user;
  return { ...publicUser, role: normalizeRole(publicUser.role) };
}

// ---- Mock implementations ----
async function mockLogin(email, password) {
  await sleep(600);
  const db = seedDb();
  const user = db.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (!user || user.password !== password) {
    throw new Error('Invalid email or password.');
  }
  const token = generateToken();
  return { token, user: toPublicUser(user) };
}

async function mockFetchCurrentUser(token) {
  await sleep(300);
  const session = storage.get('session');
  if (!session || session.token !== token) {
    throw new Error('Session expired. Please log in again.');
  }
  const db = seedDb();
  const user = db.find((u) => u.id === session.userId);
  if (!user) throw new Error('User not found.');
  return toPublicUser(user);
}

async function mockRequestPasswordReset(email) {
  await sleep(600);
  const db = seedDb();
  const user = db.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  // Always resolve successfully (don't leak which emails exist), but only
  // generate a real token if the user exists.
  if (user) {
    const token = generateToken();
    const tokens = storage.get(RESET_TOKENS_KEY, {});
    tokens[token] = { email: user.email, expires: Date.now() + 1000 * 60 * 30 };
    storage.set(RESET_TOKENS_KEY, tokens);
    // In a real app this token would be emailed. For this demo we return
    // it directly so the "email" step can be simulated on-screen.
    return { message: 'Reset instructions sent if the email exists.', devToken: token };
  }
  return { message: 'Reset instructions sent if the email exists.', devToken: null };
}

async function mockResetPassword(token, newPassword) {
  await sleep(600);
  const tokens = storage.get(RESET_TOKENS_KEY, {});
  const entry = tokens[token];
  if (!entry || entry.expires < Date.now()) {
    throw new Error('This reset link is invalid or has expired.');
  }
  const db = seedDb();
  const idx = db.findIndex((u) => u.email.toLowerCase() === entry.email.toLowerCase());
  if (idx === -1) throw new Error('User not found.');
  db[idx].password = newPassword;
  saveDb(db);
  delete tokens[token];
  storage.set(RESET_TOKENS_KEY, tokens);
  return { message: 'Password has been reset successfully.' };
}

async function mockChangePassword(userId, currentPassword, newPassword) {
  await sleep(600);
  const db = seedDb();
  const idx = db.findIndex((u) => u.id === userId);
  if (idx === -1) throw new Error('User not found.');
  if (db[idx].password !== currentPassword) {
    throw new Error('Current password is incorrect.');
  }
  db[idx].password = newPassword;
  saveDb(db);
  return { message: 'Password changed successfully.' };
}

// Reads the *current* demo user credentials straight out of the mock
// "database" so the login hint never goes stale after a password change.
// Only meaningful in mock mode — a real backend would never expose this.
function mockGetDemoCredentials() {
  const db = seedDb();
  const demoUser = db.find((u) => u.id === 'u1');
  if (!demoUser) return null;
  return { email: demoUser.email, password: demoUser.password };
}

// Lists every demo account (one per RBAC role) so the login page can show
// how role-based visibility differs. Mock mode only.
function mockGetDemoAccounts() {
  return seedDb().map(({ id, name, email, password, role }) => ({
    id,
    name,
    email,
    password,
    role: normalizeRole(role),
  }));
}

// ---- Public API (switches between mock and real backend) ----
export const authApi = {
  async login(email, password) {
    if (USE_MOCK) return mockLogin(email, password);
    return api.post('/auth/login', { email, password });
  },

  async fetchCurrentUser(token) {
    if (USE_MOCK) return mockFetchCurrentUser(token);
    return api.get('/auth/me', token);
  },

  async requestPasswordReset(email) {
    if (USE_MOCK) return mockRequestPasswordReset(email);
    return api.post('/auth/forgot-password', { email });
  },

  async resetPassword(token, newPassword) {
    if (USE_MOCK) return mockResetPassword(token, newPassword);
    return api.post('/auth/reset-password', { token, newPassword });
  },

  async changePassword(userId, currentPassword, newPassword, token) {
    if (USE_MOCK) return mockChangePassword(userId, currentPassword, newPassword);
    return api.post('/auth/change-password', { currentPassword, newPassword }, token);
  },

  // Only returns real data in mock mode; used solely to keep the login
  // page's "demo credentials" hint accurate after a password change.
  getDemoCredentials() {
    if (USE_MOCK) return mockGetDemoCredentials();
    return null;
  },

  // All demo accounts (one per RBAC role) for the login page — mock mode only.
  getDemoAccounts() {
    if (USE_MOCK) return mockGetDemoAccounts();
    return [];
  },
};
