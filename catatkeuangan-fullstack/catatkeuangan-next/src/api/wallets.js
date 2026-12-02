import { request } from './client';

export function getWallets() {
  return request('/wallets');
}

export function getWallet(id) {
  return request(`/wallets/${id}`);
}

