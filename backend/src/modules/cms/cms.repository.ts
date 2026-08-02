import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { DatabaseService } from '../../database/database.service';
import { UpdateCmsPageDto } from './dto/update-cms-page.dto';

@Injectable()
export class CmsRepository {
    constructor(private db: DatabaseService) {}

    // ── Public ─────────────────────────────────────────────────────────────

    async findAll() {
        return this.db.cmsPage.findMany({
            where: { isPublished: true },
            orderBy: { slug: 'asc' },
        });
    }

    async findBySlug(slug: string) {
        const page = await this.db.cmsPage.findUnique({ where: { slug } });
        if (!page || !page.isPublished) {
            throw new NotFoundException({ code: 'PAGE_NOT_FOUND', message: `CMS page '${slug}' not found` });
        }
        return page;
    }

    // ── Admin ──────────────────────────────────────────────────────────────

    // Returns all pages (published + draft) for admin view
    findAllAdmin() {
        return this.db.cmsPage.findMany({ orderBy: { slug: 'asc' } });
    }

    async findBySlugAdmin(slug: string) {
        const page = await this.db.cmsPage.findUnique({ where: { slug } });
        if (!page) {
            throw new NotFoundException({ code: 'PAGE_NOT_FOUND', message: `CMS page '${slug}' not found` });
        }
        return page;
    }

    async updateBySlug(slug: string, dto: UpdateCmsPageDto) {
        // Verify exists first
        await this.findBySlugAdmin(slug);

        const data: Prisma.CmsPageUpdateInput = {};
        if (dto.title       !== undefined) data.title       = dto.title;
        if (dto.titleAm     !== undefined) data.titleAm     = dto.titleAm;
        if (dto.content     !== undefined) data.content     = dto.content;
        if (dto.contentAm   !== undefined) data.contentAm   = dto.contentAm;
        if (dto.isPublished !== undefined) data.isPublished = dto.isPublished;

        return this.db.cmsPage.update({ where: { slug }, data });
    }
}
