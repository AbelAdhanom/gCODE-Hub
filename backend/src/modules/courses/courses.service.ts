import { Injectable } from '@nestjs/common';
import { CoursesRepository } from './courses.repository';
import { QueryCoursesDto } from './dto/query-courses.dto';

@Injectable()
export class CoursesService {
    constructor(private repo: CoursesRepository) {}

    findAll(filters: QueryCoursesDto) {
        return this.repo.findAll(filters);
    }

    findBySlug(slug: string) {
        return this.repo.findBySlug(slug);
    }

    async getCategories() {
        const rows = await this.repo.findCategories();
        return rows.map((r) => r.category).filter(Boolean);
    }
}
