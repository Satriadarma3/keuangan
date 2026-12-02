import { request } from './client';

export function getTransactions(params) {
  return request('/transactions', { params });
}

export function getTransaction(id) {
  return request(`/transactions/${id}`);
}

export function createTransaction(payload) {
  return request('/transactions', { method: 'POST', body: payload });
}

export function updateTransaction(id, payload) {
  return request(`/transactions/${id}`, { method: 'PUT', body: payload });
}

export function deleteTransaction(id) {
  return request(`/transactions/${id}`, { method: 'DELETE' });
}

