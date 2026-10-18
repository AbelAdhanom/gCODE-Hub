import { apiService } from './api';

function parsePrice(value) {
  if (value == null || value === '') return undefined;
  if (typeof value === 'number') return value;
  const match = String(value).match(/[\d,]+(?:\.\d+)?/);
  return match ? parseFloat(match[0].replace(/,/g, '')) : undefined;
}

export class ProductsApiService {
  async getAll(query = {}) {
    const params = new URLSearchParams();
    if (query.search) params.append('search', query.search);
    if (query.status) params.append('status', query.status);
    if (query.featured !== undefined) params.append('featured', query.featured);
    if (query.page) params.append('page', query.page);
    if (query.limit) params.append('limit', query.limit);

    const endpoint = `/v1/admin/products${params.toString() ? '?' + params.toString() : ''}`;
    return apiService.get(endpoint);
  }

  async getById(id) {
    return apiService.get(`/v1/admin/products/${id}`);
  }

  async create(data) {
    const payload = {
      name: data.title,
      slug: data.title.toLowerCase().replace(/\s+/g, '-'),
      description: data.description,
      imageUrl: data.imageUrl?.trim() || undefined,
      categoryId: data.categoryId || undefined,
      price: parsePrice(data.price),
      currency: 'ETB',
      duration: data.duration?.trim() || undefined,
      tags: data.tags ? data.tags.split(',').map(t => t.trim()) : [],
      isPublished: data.status === 'published',
      isArchived: false,
    };
    return apiService.post('/v1/admin/products', payload);
  }

  async update(id, data) {
    const payload = {
      name: data.title,
      description: data.description,
      imageUrl: data.imageUrl?.trim() || undefined,
      categoryId: data.categoryId || undefined,
      price: parsePrice(data.price),
      currency: 'ETB',
      duration: data.duration?.trim() || undefined,
      tags: data.tags ? data.tags.split(',').map(t => t.trim()) : [],
      isPublished: data.status === 'published',
      isArchived: false,
    };
    return apiService.patch(`/v1/admin/products/${id}`, payload);
  }

  async delete(id) {
    return apiService.delete(`/v1/admin/products/${id}`);
  }

  async archive(id) {
    return apiService.patch(`/v1/admin/products/${id}/archive`, {});
  }

  async setPublished(id, isPublished) {
    return apiService.patch(`/v1/admin/products/${id}/publish`, { isPublished });
  }

  // Software Inquiry methods
  async getInquiries(query = {}) {
    const params = new URLSearchParams();
    if (query.search) params.append('search', query.search);
    if (query.status) params.append('status', query.status);
    if (query.page) params.append('page', query.page);
    if (query.limit) params.append('limit', query.limit);

    const endpoint = `/v1/admin/inquiries${params.toString() ? '?' + params.toString() : ''}`;
    return apiService.get(endpoint);
  }

  async getInquiryById(id) {
    return apiService.get(`/v1/admin/inquiries/${id}`);
  }

  async updateInquiryStatus(id, status) {
    return apiService.patch(`/v1/admin/inquiries/${id}/status`, { status });
  }

  async deleteInquiry(id) {
    return apiService.delete(`/v1/admin/inquiries/${id}`);
  }
}

export const productsApi = new ProductsApiService();
