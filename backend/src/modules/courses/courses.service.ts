import { Injectable } from '@nestjs/common';
import { CoursesRepository } from './courses.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { QueryCoursesDto } from './dto/query-courses.dto';
import { QueryAdminCoursesDto } from './dto/query-admin-courses.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Injectable()
export class CoursesService {
    constructor(
        private repo: CoursesRepository,
        private auditLogs: AuditLogsService,
    ) {}

    // ── Public ──────────────────────────────────────────────────────────────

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

    // ── Admin ────────────────────────────────────────────────────────────────

    findAllAdmin(dto: QueryAdminCoursesDto) {
        return this.repo.findAllAdmin(dto);
    }

    findByIdAdmin(id: string) {
        return this.repo.findByIdAdmin(id);
    }

    async update(id: string, dto: UpdateCourseDto, actorId: string) {
        const course = await this.repo.update(id, dto);

        await this.auditLogs.record({
            actorId,
            action: 'update',
            entity: 'course',
            entityId: id,
            changes: dto as Record<string, unknown>,
        });

        return { success: true, data: course };
    }
}
