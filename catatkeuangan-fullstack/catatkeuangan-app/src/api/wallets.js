import { request } from './client';

// GET /api/wallets
// response: [{ id, name, type: 'bank'|'ewallet'|'cash'|'savings', balance }]
export function getWallets() {
  return request('/wallets');
}

// GET /api/wallets/:id
export function getWallet(id) {
  return request(`/wallets/${id}`);
}
