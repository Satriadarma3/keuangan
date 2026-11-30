// Lapisan fetch dasar. Semua request API melewati sini supaya
// token, base URL, dan penanganan error konsisten di satu tempat.

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

function getToken() {
  return localStorage.getItem('ck_token');
}

export function isLoggedIn() {
  return Boolean(getToken());
}

export function setToken(token) {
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
    // Token kedaluwarsa / tidak valid -> kembali ke halaman login
    if (res.status === 401 && path !== '/auth/login') {
      setToken(null);
      window.location.assign('/login');
    }
    throw new Error(message);
  }

  if (res.status === 204) return null;
  return res.json();
}
