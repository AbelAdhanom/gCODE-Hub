export interface SearchResult {
  id: string;
  type: 'product' | 'service' | 'course' | 'job' | 'tender';
  title: string;
  name?: string;
  slug: string;
  description?: string;
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  tags?: string[];
  price?: number;
  currency?: string;
  iconUrl?: string;
  imageUrl?: string;
  relevanceScore: number;
  highlights?: {
    name?: string[];
    description?: string[];
  };
  createdAt: Date;
}

export interface PaginatedSearchResults {
  results: SearchResult[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  query: string;
  executionTime: number;
}

export interface SearchSuggestion {
  text: string;
  type: 'search' | 'popular' | 'trending';
  count?: number;
}

export interface SearchStatistics {
  totalSearches: number;
  uniqueSearches: number;
  topSearches: Array<{ query: string; count: number }>;
  searchesByType: Record<string, number>;
}
