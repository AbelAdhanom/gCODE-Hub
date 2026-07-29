import { Controller, Get, Param, Query } from '@nestjs/common';
import { CmsService } from './cms.service';
import { QueryCmsPageDto } from './dto/query-cms-page.dto';

// All CMS endpoints are public (no auth required).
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
