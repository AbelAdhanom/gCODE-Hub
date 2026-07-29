import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { CoursesService } from './courses.service';
import { QueryCoursesDto } from './dto/query-courses.dto';
import { QueryAdminCoursesDto } from './dto/query-admin-courses.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';

// ── Public routes ──────────────────────────────────────────────────────────────
@Controller('courses')
export class CoursesController {
    constructor(private coursesService: CoursesService) {}

    // GET /api/v1/courses?category=web&level=beginner&deliveryMode=online
    @Get()
    findAll(@Query() query: QueryCoursesDto) {
        return this.coursesService.findAll(query);
    }

    // GET /api/v1/courses/categories — declared before :slug to avoid route shadowing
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

// ── Admin routes ───────────────────────────────────────────────────────────────
@Controller('admin/courses')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleName.admin, RoleName.staff)
export class AdminCoursesController {
    constructor(private coursesService: CoursesService) {}

    // GET /api/v1/admin/courses?isPublished=false&search=python&page=1&limit=20
    @Get()
    findAll(@Query() query: QueryAdminCoursesDto) {
        return this.coursesService.findAllAdmin(query);
    }

    // GET /api/v1/admin/courses/:id
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.coursesService.findByIdAdmin(id);
    }

    // PATCH /api/v1/admin/courses/:id
    @Patch(':id')
    update(
        @Param('id') id: string,
        @Body() dto: UpdateCourseDto,
        @CurrentUser() actor: any,
    ) {
        return this.coursesService.update(id, dto, actor.id);
    }
}
