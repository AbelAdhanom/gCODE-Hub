import { Injectable } from '@nestjs/common';
import { CmsRepository } from './cms.repository';

@Injectable()
export class CmsService {
    constructor(private repo: CmsRepository) {}

    async findAll(lang: 'en' | 'am' = 'en') {
        const pages = await this.repo.findAll();
        return pages.map((p) => this.toResponse(p, lang));
    }

    async findBySlug(slug: string, lang: 'en' | 'am' = 'en') {
        const page = await this.repo.findBySlug(slug);
        return this.toResponse(page, lang);
    }

    // Return Amharic fields when lang=am and they are populated,
    // otherwise fall back to English fields.
    private toResponse(page: any, lang: 'en' | 'am') {
        return {
            slug: page.slug,
            title: lang === 'am' && page.titleAm ? page.titleAm : page.title,
            content: lang === 'am' && page.contentAm ? page.contentAm : page.content,
            updatedAt: page.updatedAt,
        };
    }
}
