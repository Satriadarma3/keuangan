import { request } from './client';

export function getSummary(month) {
  return request('/summary', { params: { month } });
}

export function getMonthlyHistory(months = 6, endMonth) {
  return request('/summary/history', { params: { months, endMonth } });
}

