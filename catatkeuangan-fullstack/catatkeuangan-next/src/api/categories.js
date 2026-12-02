import { request } from './client';

export function getCategories(type) {
  return request('/categories', { params: { type } });
}

