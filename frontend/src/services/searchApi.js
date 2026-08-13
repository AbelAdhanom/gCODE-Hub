import { apiService } from './api';

class SearchApiService {
  constructor(apiService) {
    this.apiService = apiService;
  }

  // Global search across products and services
  async search(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.apiService.get(`/v1/public/search${queryString ? `?${queryString}` : ''}`);
  }

  // Get search suggestions/autocomplete
  async getSuggestions(query, limit = 5) {
    const params = new URLSearchParams({
      query,
      limit,
    }).toString();
    return this.apiService.get(`/v1/public/search/suggestions?${params}`);
  }

  // Get popular searches
  async getPopularSearches() {
    return this.apiService.get('/v1/public/search/popular');
  }

  // Build search parameters
  buildParams(filters = {}) {
    const params = {};

    if (filters.query) params.query = filters.query;
    if (filters.types && filters.types.length > 0) params.types = filters.types.join(',');
    if (filters.categoryId) params.categoryId = filters.categoryId;
    if (filters.sortBy) params.sortBy = filters.sortBy;
    if (filters.sortOrder) params.sortOrder = filters.sortOrder;
    if (filters.page) params.page = filters.page;
    if (filters.limit) params.limit = filters.limit;

    return params;
  }
}

export const searchApi = new SearchApiService(apiService);
