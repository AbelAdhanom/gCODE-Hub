import { api, USE_MOCK } from './api';
import { storage } from '../utils/storage';
import { sleep } from '../utils/helpers';

const DB_KEY = 'mock_users_db';

function getDb() {
  return storage.get(DB_KEY, []);
}

function saveDb(db) {
  storage.set(DB_KEY, db);
}

function toPublicUser(user) {
  if (!user) return null;
  const { password, ...publicUser } = user;
  return publicUser;
}

async function mockUpdateProfile(userId, updates) {
  await sleep(600);
  const db = getDb();
  const idx = db.findIndex((u) => u.id === userId);
  if (idx === -1) throw new Error('User not found.');
  db[idx] = { ...db[idx], ...updates };
  saveDb(db);
  return toPublicUser(db[idx]);
}

export const profileApi = {
  async updateProfile(userId, updates, token) {
    if (USE_MOCK) return mockUpdateProfile(userId, updates);
    return api.put('/profile', updates, token);
  },
};
