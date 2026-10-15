import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { SearchQueryDto, SearchResult, PaginatedSearchResults } from './dto';

@Injectable()
export class SearchRepository {
  constructor(private prisma: DatabaseService) {}

  async searchAll(dto: SearchQueryDto): Promise<PaginatedSearchResults> {
    const {
      query,
      types = ['products', 'services'],
      categoryId,
      sortBy = 'relevance',
      sortOrder = 'desc',
      page = 1,
      limit = 20,
    } = dto;

    const startTime = Date.now();
    const results: SearchResult[] = [];

    // Search products
    if (types.includes('products')) {
      const products = await this.searchProducts(query, categoryId, limit);
      results.push(...products);
    }

    // Search services
    if (types.includes('services')) {
      const services = await this.searchServices(query, categoryId, limit);
      results.push(...services);
    }

    // Sort results
    const sortedResults = this.sortResults(results, sortBy, sortOrder);

    // Paginate
    const skip = (page - 1) * limit;
    const paginatedResults = sortedResults.slice(skip, skip + limit);
    const total = sortedResults.length;

    const executionTime = Date.now() - startTime;

    return {
      results: paginatedResults,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      query,
      executionTime,
    };
  }

  private async searchProducts(query: string, categoryId?: string, limit: number = 50): Promise<SearchResult[]> {
    const searchQuery = query.toLowerCase();

    const products = await this.prisma.product.findMany({
      where: {
        isPublished: true,
        isArchived: false,
        ...(categoryId && { categoryId }),
        OR: [
          { name: { contains: searchQuery} },
          { description: { contains: searchQuery} },
          { tags: { array_contains: searchQuery } as any },
        ],
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
      take: limit,
    });

    return products.map(product => ({
      id: product.id,
      type: 'product' as const,
      title: product.name,
      name: product.name,
      slug: product.slug,
      description: product.description,
      category: (product as any).category,
      tags: (Array.isArray(product.tags) ? product.tags : []) as string[],
      price: product.price ? Number(product.price) : undefined,
      currency: product.currency,
      imageUrl: product.imageUrl,
      relevanceScore: this.calculateRelevance(product.name, product.description || '', query),
      highlights: this.generateHighlights(product.name, product.description || '', query),
      createdAt: product.createdAt,
    }));
  }

  private async searchServices(query: string, categoryId?: string, limit: number = 50): Promise<SearchResult[]> {
    const searchQuery = query.toLowerCase();

    const services = await this.prisma.serviceOffering.findMany({
      where: {
        isPublished: true,
        isArchived: false,
        ...(categoryId && { categoryId }),
        OR: [
          { name: { contains: searchQuery} },
          { description: { contains: searchQuery} },
          { tags: { array_contains: searchQuery } as any },
        ],
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
      take: limit,
    });

    return services.map(service => ({
      id: service.id,
      type: 'service' as const,
      title: service.name,
      name: service.name,
      slug: service.slug,
      description: service.description,
      category: (service as any).category,
      tags: (Array.isArray(service.tags) ? service.tags : []) as string[],
      iconUrl: service.iconUrl,
      relevanceScore: this.calculateRelevance(service.name, service.description || '', query),
      highlights: this.generateHighlights(service.name, service.description || '', query),
      createdAt: service.createdAt,
    }));
  }

  private calculateRelevance(name: string, description: string, query: string): number {
    const queryLower = query.toLowerCase();
    const nameLower = name.toLowerCase();
    const descLower = description.toLowerCase();

    let score = 0;

    // Exact name match: 100 points
    if (nameLower === queryLower) score += 100;
    // Name starts with query: 80 points
    else if (nameLower.startsWith(queryLower)) score += 80;
    // Name contains query: 50 points
    else if (nameLower.includes(queryLower)) score += 50;

    // Description contains query: 30 points
    if (descLower.includes(queryLower)) score += 30;

    // Bonus: query appears multiple times
    const nameMatches = (nameLower.match(new RegExp(queryLower, 'g')) || []).length;
    const descMatches = (descLower.match(new RegExp(queryLower, 'g')) || []).length;
    score += (nameMatches + descMatches) * 5;

    return Math.min(score, 100);
  }

  private generateHighlights(name: string, description: string, query: string): { name?: string[]; description?: string[] } {
    const highlights: { name?: string[]; description?: string[] } = {};
    const queryLower = query.toLowerCase();

    // Highlight in name
    if (name.toLowerCase().includes(queryLower)) {
      const regex = new RegExp(`(${query})`, 'gi');
      const matches = name.match(regex) || [];
      if (matches.length > 0) {
        highlights.name = [...new Set(matches)];
      }
    }

    // Highlight in description
    if (description.toLowerCase().includes(queryLower)) {
      const regex = new RegExp(`(.{0,20}${query}.{0,20})`, 'gi');
      const matches = description.match(regex) || [];
      if (matches.length > 0) {
        highlights.description = [...new Set(matches)].slice(0, 2);
      }
    }

    return highlights;
  }

  private sortResults(results: SearchResult[], sortBy: string, sortOrder: 'asc' | 'desc'): SearchResult[] {
    const sorted = [...results];

    sorted.sort((a, b) => {
      let compareValue = 0;

      switch (sortBy) {
        case 'relevance':
          compareValue = a.relevanceScore - b.relevanceScore;
          break;
        case 'name':
          compareValue = a.title.localeCompare(b.title);
          break;
        case 'price':
          compareValue = (a.price || 0) - (b.price || 0);
          break;
        case 'createdAt':
          compareValue = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        default:
          compareValue = a.relevanceScore - b.relevanceScore;
      }

      return sortOrder === 'desc' ? -compareValue : compareValue;
    });

    return sorted;
  }

  async getSuggestions(query: string, limit: number = 5): Promise<string[]> {
    if (!query || query.length < 2) return [];

    const searchQuery = query.toLowerCase();
    const suggestions = new Set<string>();

    // Get suggestions from products
    const products = await this.prisma.product.findMany({
      where: {
        isPublished: true,
        isArchived: false,
        name: { contains: searchQuery},
      },
      select: { name: true },
      take: limit,
    });

    products.forEach(p => suggestions.add(p.name));

    // Get suggestions from services
    const services = await this.prisma.serviceOffering.findMany({
      where: {
        isPublished: true,
        isArchived: false,
        name: { contains: searchQuery},
      },
      select: { name: true },
      take: limit,
    });

    services.forEach(s => suggestions.add(s.name));

    // Get tag suggestions
    const allProducts = await this.prisma.product.findMany({
      where: { isPublished: true, isArchived: false },
      select: { tags: true },
    });

    const allServices = await this.prisma.serviceOffering.findMany({
      where: { isPublished: true, isArchived: false },
      select: { tags: true },
    });

    const allTags = new Set<string>();
    [...allProducts, ...allServices].forEach(item => {
      const tagsList = Array.isArray(item.tags) ? (item.tags as string[]) : [];
      tagsList
        .filter(tag => typeof tag === 'string' && tag.toLowerCase().includes(searchQuery))
        .forEach(tag => allTags.add(tag));
    });

    allTags.forEach(tag => suggestions.add(tag));

    return Array.from(suggestions).slice(0, limit);
  }

  async logSearch(query: string, userId?: string, resultCount?: number): Promise<void> {
    // Store search in cache/analytics (optional - can be implemented with Redis later)
    // For now, just track that search happened
    console.log(`Search: "${query}" | Results: ${resultCount || 0} | User: ${userId || 'anonymous'}`);
  }
}
