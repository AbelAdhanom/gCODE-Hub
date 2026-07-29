import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class CmsRepository {
    constructor(private db: DatabaseService) {}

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
}
