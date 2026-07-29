import { Controller, Get, Param, Query } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { QueryCoursesDto } from './dto/query-courses.dto';

// All endpoints are public (no auth required).
@Controller('courses')
export class CoursesController {
    constructor(private coursesService: CoursesService) {}

    // GET /api/v1/courses?category=web&level=beginner&deliveryMode=online
    @Get()
    findAll(@Query() query: QueryCoursesDto) {
        return this.coursesService.findAll(query);
    }

    // GET /api/v1/courses/categories  — must be before :slug to avoid route shadowing
    @Get('categories')
    getCategories() {
        return this.coursesService.getCategories();
    }

    // GET /api/v1/courses/:slug
    @Get(':slug')
    findOne(@Param('slug') slug: string) {
        return this.coursesService.findBySlug(slug);
    }
}
