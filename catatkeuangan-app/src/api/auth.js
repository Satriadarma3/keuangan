import { request, setToken } from './client';

// POST /api/auth/login
// body: { email, password }
// response: { token, user: { id, name, email } }
export async function login(email, password) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  setToken(data.token);
  localStorage.setItem('ck_user', JSON.stringify(data.user));
  return data.user;
}

// POST /api/auth/register
// body: { name, email, password }
export async function register(name, email, password) {
  const data = await request('/auth/register', {
    method: 'POST',
    body: { name, email, password },
  });
  setToken(data.token);
  localStorage.setItem('ck_user', JSON.stringify(data.user));
  return data.user;
}

export function logout() {
  setToken(null);
}

// Pengguna yang tersimpan saat login (untuk nama di Navbar / sapaan)
export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('ck_user'));
  } catch {
    return null;
  }
}

// GET /api/auth/me
// response: { id, name, email }
export function getCurrentUser() {
  return request('/auth/me');
}
