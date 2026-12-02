import { request, setToken } from './client';

export async function login(email, password) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  setToken(data.token);
  if (typeof window !== 'undefined') {
    localStorage.setItem('ck_user', JSON.stringify(data.user));
  }
  return data.user;
}

export async function register(name, email, password) {
  const data = await request('/auth/register', {
    method: 'POST',
    body: { name, email, password },
  });
  setToken(data.token);
  if (typeof window !== 'undefined') {
    localStorage.setItem('ck_user', JSON.stringify(data.user));
  }
  return data.user;
}

export function logout() {
  setToken(null);
}

export function getStoredUser() {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(localStorage.getItem('ck_user'));
  } catch {
    return null;
  }
}

export function getCurrentUser() {
  return request('/auth/me');
}

