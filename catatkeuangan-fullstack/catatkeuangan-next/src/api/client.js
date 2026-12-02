// Lapisan fetch dasar untuk Next.js (client-side).

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '/api';

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('ck_token');
}

export function isLoggedIn() {
  return Boolean(getToken());
}

export function setToken(token) {
  if (typeof window === 'undefined') return;
  if (token) localStorage.setItem('ck_token', token);
  else {
    localStorage.removeItem('ck_token');
    localStorage.removeItem('ck_user');
  }
}

export async function request(path, { method = 'GET', body, params } = {}) {
  let url = `${BASE_URL}${path}`;

  if (params) {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    ).toString();
    if (qs) url += `?${qs}`;
  }

  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let message = `Permintaan gagal (${res.status})`;
    try {
      const data = await res.json();
      message = data.message || message;
    } catch {
      // respons tidak berupa JSON, abaikan
    }
    if (res.status === 401 && path !== '/auth/login' && typeof window !== 'undefined') {
      setToken(null);
      window.location.assign('/login');
    }
    throw new Error(message);
  }

  if (res.status === 204) return null;
  return res.json();
}

