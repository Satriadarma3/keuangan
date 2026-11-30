import { request } from './client';

// GET /api/transactions?month=YYYY-MM&type=&categoryId=&walletId=&search=&page=
// response: { items: [{ id, type, amount, categoryId, categoryName, walletId, walletName, date, note }], total, page, pageSize }
export function getTransactions(params) {
  return request('/transactions', { params });
}

// GET /api/transactions/:id
export function getTransaction(id) {
  return request(`/transactions/${id}`);
}

// POST /api/transactions
// body: { type: 'expense'|'income', amount, categoryId, walletId, date, note }
// response: { id, ...dibuat }
export function createTransaction(payload) {
  return request('/transactions', { method: 'POST', body: payload });
}

// PUT /api/transactions/:id
export function updateTransaction(id, payload) {
  return request(`/transactions/${id}`, { method: 'PUT', body: payload });
}

// DELETE /api/transactions/:id
export function deleteTransaction(id) {
  return request(`/transactions/${id}`, { method: 'DELETE' });
}
