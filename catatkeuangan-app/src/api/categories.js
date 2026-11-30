import { request } from './client';

// GET /api/categories?type=expense|income
// response: [{ id, name, type }]
export function getCategories(type) {
  return request('/categories', { params: { type } });
}
