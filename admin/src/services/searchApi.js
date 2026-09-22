import { apiService } from './api';

class SearchApiService {
  async searchAllContentTypes(query) {
    if (!query || query.trim().length === 0) {
      return [];
    }

    const normalizedQuery = query.trim().toLowerCase();
    const keywords = normalizedQuery.split(/\s+/).filter(k => k.length > 0);

    try {
      // Search in parallel across all content types
      const [
        courses,
        products,
        services,
        vacancies,
        internships,
        tenders,
        events,
        news,
        logs
      ] = await Promise.allSettled([
        this.searchCourses(keywords),
        this.searchProducts(keywords),
        this.searchServices(keywords),
        this.searchVacancies(keywords),
        this.searchInternships(keywords),
        this.searchTenders(keywords),
        this.searchEvents(keywords),
        this.searchNews(keywords),
        this.searchLogs(keywords)
      ]);

      const allResults = [];

      // Process each content type result
      const addResults = (result, type) => {
        if (result.status === 'fulfilled' && Array.isArray(result.value)) {
          allResults.push(...result.value.map(item => ({
            ...item,
            type,
            matchScore: this.calculateMatchScore(item, keywords)
          })));
        }
      };

      addResults(courses, 'course');
      addResults(products, 'product');
      addResults(services, 'service');
      addResults(vacancies, 'vacancy');
      addResults(internships, 'internship');
      addResults(tenders, 'tender');
      addResults(events, 'event');
      addResults(news, 'news');
      addResults(logs, 'log');

      // Filter out zero-score results and sort by relevance
      const filtered = allResults
        .filter(r => r.matchScore > 0)
        .sort((a, b) => b.matchScore - a.matchScore);

      // Apply limits: max 10 per type, 50 total
      const limitedResults = this.limitResults(filtered);

      return limitedResults;
    } catch (error) {
      console.error('Search error:', error);
      return [];
    }
  }

  calculateMatchScore(item, keywords) {
    if (!keywords || keywords.length === 0) {
      return 0;
    }

    let titleMatches = 0;
    let descriptionMatches = 0;

    const title = (item.title || '').toLowerCase();
    const description = (item.description || '').toLowerCase();

    for (const keyword of keywords) {
      if (title.includes(keyword)) titleMatches++;
      if (description && description.includes(keyword)) descriptionMatches++;
    }

    const titleScore = (titleMatches / keywords.length) * 60;
    const descriptionScore = (descriptionMatches / keywords.length) * 40;

    const score = titleScore + descriptionScore;
    return Math.min(100, Math.max(0, score));
  }

  limitResults(results) {
    const typeGroups = {};
    const limited = [];

    for (const result of results) {
      const type = result.type;
      if (!typeGroups[type]) typeGroups[type] = [];
      
      if (typeGroups[type].length < 10) {
        typeGroups[type].push(result);
        limited.push(result);
      }

      if (limited.length >= 50) break;
    }

    return limited;
  }

  async searchCourses(keywords) {
    try {
      const response = await apiService.get('/v1/admin/courses');
      return Array.isArray(response) ? response : response.data || [];
    } catch {
      return [];
    }
  }

  async searchProducts(keywords) {
    try {
      const response = await apiService.get('/v1/admin/products');
      return Array.isArray(response) ? response : response.data || [];
    } catch {
      return [];
    }
  }

  async searchServices(keywords) {
    try {
      const response = await apiService.get('/v1/admin/services');
      return Array.isArray(response) ? response : response.data || [];
    } catch {
      return [];
    }
  }

  async searchVacancies(keywords) {
    try {
      const response = await apiService.get('/v1/admin/vacancies');
      return Array.isArray(response) ? response : response.data || [];
    } catch {
      return [];
    }
  }

  async searchInternships(keywords) {
    try {
      const response = await apiService.get('/v1/admin/vacancies?type=internship');
      return Array.isArray(response) ? response : response.data || [];
    } catch {
      return [];
    }
  }

  async searchTenders(keywords) {
    try {
      const response = await apiService.get('/v1/admin/tenders');
      return Array.isArray(response) ? response : response.data || [];
    } catch {
      return [];
    }
  }

  async searchEvents(keywords) {
    try {
      const response = await apiService.get('/v1/admin/content/events');
      return Array.isArray(response) ? response : response.data || [];
    } catch {
      return [];
    }
  }

  async searchNews(keywords) {
    try {
      const response = await apiService.get('/v1/admin/content/news');
      return Array.isArray(response) ? response : response.data || [];
    } catch {
      return [];
    }
  }

  async searchLogs(keywords) {
    try {
      const response = await apiService.get('/v1/admin/lms/sync/logs');
      return Array.isArray(response) ? response : response.data || [];
    } catch {
      return [];
    }
  }
}

export const searchApi = new SearchApiService();
