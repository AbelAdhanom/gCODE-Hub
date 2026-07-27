// Generic fetch wrapper used when talking to a real backend.
// When VITE_USE_MOCK=true (default, see .env), authApi/profileApi
// use an in-browser mock instead of calling this at all, so the
// app runs immediately with no backend required.

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const USE_MOCK = String(import.meta.env.VITE_USE_MOCK ?? 'true') === 'true';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message = data?.message || `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  get: (path, token) => request(path, { method: 'GET', token }),
  post: (path, body, token) => request(path, { method: 'POST', body, token }),
  put: (path, body, token) => request(path, { method: 'PUT', body, token }),
  patch: (path, body, token) => request(path, { method: 'PATCH', body, token }),
};
