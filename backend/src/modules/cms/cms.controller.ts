import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { CmsService } from './cms.service';
import { QueryCmsPageDto } from './dto/query-cms-page.dto';
import { UpdateCmsPageDto } from './dto/update-cms-page.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';

// ── Public routes ──────────────────────────────────────────────────────────────
@Controller('cms/pages')
export class CmsController {
    constructor(private cmsService: CmsService) {}

    // GET /api/v1/cms/pages?lang=en
    @Get()
    findAll(@Query() query: QueryCmsPageDto) {
        return this.cmsService.findAll(query.lang);
    }

    // GET /api/v1/cms/pages/:slug?lang=en
    @Get(':slug')
    findOne(@Param('slug') slug: string, @Query() query: QueryCmsPageDto) {
        return this.cmsService.findBySlug(slug, query.lang);
    }
}

// ── Admin routes ───────────────────────────────────────────────────────────────
@Controller('admin/content/pages')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleName.admin, RoleName.staff)
export class AdminCmsController {
    constructor(private cmsService: CmsService) {}

    // GET /api/v1/admin/content/pages  — all pages including drafts
    @Get()
    findAll() {
        return this.cmsService.findAllAdmin();
    }

    // GET /api/v1/admin/content/pages/:slug
    @Get(':slug')
    findOne(@Param('slug') slug: string) {
        return this.cmsService.findBySlugAdmin(slug);
    }

    // PATCH /api/v1/admin/content/pages/:slug
    @Patch(':slug')
    update(
        @Param('slug') slug: string,
        @Body() dto: UpdateCmsPageDto,
        @CurrentUser() actor: any,
    ) {
        return this.cmsService.update(slug, dto, actor.id);
    }
}
