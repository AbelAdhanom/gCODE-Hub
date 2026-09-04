import { apiService } from './api';

const auth = () => {
  const token = localStorage.getItem('auth_token');
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

class ProductsApiService {
  constructor(apiService) {
    this.apiService = apiService;
  }

  // Public endpoints - no authentication
  async getAllProducts(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.apiService.get(`/v1/public/products${queryString ? `?${queryString}` : ''}`);
  }

  async getProductBySlug(slug) {
    return this.apiService.get(`/v1/public/products/${slug}`);
  }

  async getProductTags() {
    return this.apiService.get('/v1/public/products/tags');
  }

  // Submit inquiry - public endpoint (no authentication required)
  async submitInquiry(inquiryData) {
    return this.apiService.post('/v1/public/products/inquiries', inquiryData);
  }

  // Admin endpoints - requires authentication
  async createProduct(productData) {
    return this.apiService.post('/v1/admin/products', productData);
  }

  async updateProduct(productId, productData) {
    return this.apiService.put(`/v1/admin/products/${productId}`, productData);
  }

  async archiveProduct(productId) {
    return this.apiService.put(`/v1/admin/products/${productId}/archive`, {});
  }

  async deleteProduct(productId) {
    return this.apiService.delete(`/v1/admin/products/${productId}`);
  }

  // Helper to build query parameters
  buildParams(filters = {}) {
    const params = {};

    if (filters.search) params.search = filters.search;
    if (filters.categoryId) params.categoryId = filters.categoryId;
    if (filters.tags && filters.tags.length > 0) params.tags = filters.tags.join(',');
    if (filters.isPublished !== undefined) params.isPublished = filters.isPublished;
    if (filters.sortBy) params.sortBy = filters.sortBy;
    if (filters.sortOrder) params.sortOrder = filters.sortOrder;
    if (filters.page) params.page = filters.page;
    if (filters.limit) params.limit = filters.limit;

    return params;
  }
}

export const productsApi = new ProductsApiService(apiService);
