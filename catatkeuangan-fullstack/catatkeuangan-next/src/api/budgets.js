import { request } from './client';

export function getBudgets(month) {
  return request('/budgets', { params: { month } });
}

export function updateBudget(id, amount) {
  return request(`/budgets/${id}`, { method: 'PUT', body: { amount } });
}

export function getIncomeSources(month) {
  return request('/income-sources', { params: { month } });
}

