import { apiService } from './api';
export const categoriesApi = { getAll: (type) => apiService.get(`/v1/admin/categories?type=${type}&limit=100`) };
