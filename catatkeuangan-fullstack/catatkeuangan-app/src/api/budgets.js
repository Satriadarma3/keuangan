import { request } from './client';

// GET /api/budgets?month=YYYY-MM
// response: [{ id, categoryId, categoryName, month, amount, spent }]
export function getBudgets(month) {
  return request('/budgets', { params: { month } });
}

// PUT /api/budgets/:id
// body: { amount }
export function updateBudget(id, amount) {
  return request(`/budgets/${id}`, { method: 'PUT', body: { amount } });
}

// GET /api/income-sources?month=YYYY-MM
// response: [{ id, label, date, walletName, amount }]
// Dipakai di halaman Anggaran untuk menampilkan rincian sumber pemasukan.
export function getIncomeSources(month) {
  return request('/income-sources', { params: { month } });
}
