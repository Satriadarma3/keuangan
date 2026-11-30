import { request } from './client';

// GET /api/summary?month=YYYY-MM
// response: {
//   income, expense, balance,
//   incomeChangePct, expenseChangePct,
//   cashflow6m: [{ month: 'YYYY-MM', income, expense }],
//   walletsTotal
// }
export function getSummary(month) {
  return request('/summary', { params: { month } });
}

// GET /api/summary/history?months=6
// response: [{ month: 'YYYY-MM', income, expense, remaining }]
// Dipakai di halaman Dompet untuk riwayat sisa uang per bulan.
export function getMonthlyHistory(months = 6) {
  return request('/summary/history', { params: { months } });
}
