import { ApiService } from './api';
const api = new ApiService();
export const categoriesApi = { getAll: (type) => api.get(`/v1/admin/categories?type=${type}&limit=100`) };
