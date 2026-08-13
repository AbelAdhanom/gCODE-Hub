import { Controller, Get, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { SearchService } from './search.service';
import { SearchQueryDto, SearchSuggestionsDto } from './dto';

@Controller('v1/public/search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async search(@Query() query: SearchQueryDto) {
    const results = await this.searchService.search(query);
    return {
      success: true,
      message: 'Search completed successfully',
      data: results,
    };
  }

  @Get('suggestions')
  @HttpCode(HttpStatus.OK)
  async getSuggestions(@Query() query: SearchSuggestionsDto) {
    const suggestions = await this.searchService.getSuggestions(query.query, query.limit);
    return {
      success: true,
      message: 'Suggestions retrieved successfully',
      data: suggestions,
    };
  }

  @Get('popular')
  @HttpCode(HttpStatus.OK)
  async getPopularSearches() {
    const popular = await this.searchService.getPopularSearches();
    return {
      success: true,
      message: 'Popular searches retrieved successfully',
      data: popular,
    };
  }
}
