import { Controller, Get, Param, Query } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { QueryCategoriesDto } from './dto/query-categories.dto';

@Controller('public/categories')
export class CategoriesController {
    constructor(private service: CategoriesService) {}

    @Get()
    getAll(@Query() query: QueryCategoriesDto) {
        return this.service.getPublished(query);
    }

    @Get('type/:type')
    getByType(@Param('type') type: string, @Query() query: QueryCategoriesDto) {
        return this.service.getByType(type, query);
    }

    @Get(':slug')
    getBySlug(@Param('slug') slug: string) {
        return this.service.getBySlug(slug);
    }
}