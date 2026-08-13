import { Injectable } from '@nestjs/common';
import { SearchRepository } from './search.repository';
import { SearchQueryDto, PaginatedSearchResults } from './dto';

@Injectable()
export class SearchService {
  constructor(private repository: SearchRepository) {}

  async search(dto: SearchQueryDto): Promise<PaginatedSearchResults> {
    // Ensure at least one type is specified
    if (!dto.types || dto.types.length === 0) {
      dto.types = ['products', 'services'];
    }

    const startTime = Date.now();
    const results = await this.repository.searchAll(dto);

    // Log search (can be extended with analytics)
    await this.repository.logSearch(dto.query, undefined, results.total);

    return {
      ...results,
      executionTime: Date.now() - startTime,
    };
  }

  async getSuggestions(query: string, limit?: number): Promise<string[]> {
    return this.repository.getSuggestions(query, limit);
  }

  async getPopularSearches(): Promise<Array<{ query: string; count: number }>> {
    // Placeholder for popular searches (would require tracking in database)
    // For now, return common search terms
    return [
      { query: 'consulting', count: 245 },
      { query: 'development', count: 189 },
      { query: 'training', count: 156 },
      { query: 'software', count: 142 },
      { query: 'web', count: 128 },
    ];
  }
}
