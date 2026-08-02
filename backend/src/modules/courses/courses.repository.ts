import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { DatabaseService } from '../../database/database.service';
import { QueryCoursesDto } from './dto/query-courses.dto';
import { QueryAdminCoursesDto } from './dto/query-admin-courses.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

// Shared trainer + branch include used in both public and admin views
const COURSE_RELATIONS = {
    trainer: {
        select: {
            id: true,
            specialization: true,
            user: { select: { fullName: true } },
        },
    },
    branch: { select: { id: true, name: true, city: true } },
} satisfies Prisma.CourseInclude;

@Injectable()
export class CoursesRepository {
    constructor(private db: DatabaseService) {}

    // ── Public ─────────────────────────────────────────────────────────────

    findAll(filters: QueryCoursesDto) {
        return this.db.course.findMany({
            where: {
                isPublished: true,
                ...(filters.category    && { category:     filters.category }),
                ...(filters.level       && { level:        filters.level }),
                ...(filters.deliveryMode && { deliveryMode: filters.deliveryMode }),
            },
            include: COURSE_RELATIONS,
            orderBy: { createdAt: 'desc' },
        });
    }

    async findBySlug(slug: string) {
        const course = await this.db.course.findUnique({
            where: { slug },
            include: {
                trainer: {
                    select: {
                        id: true,
                        specialization: true,
                        bio: true,
                        qualifications: true,
                        user: { select: { fullName: true } },
                    },
                },
                branch: { select: { id: true, name: true, city: true, address: true, phone: true } },
                reviews: {
                    select: { id: true, rating: true, comment: true, createdAt: true },
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                },
            },
        });

        if (!course || !course.isPublished) {
            throw new NotFoundException({ code: 'COURSE_NOT_FOUND', message: `Course '${slug}' not found` });
        }

        return course;
    }

    findCategories(): Promise<{ category: string | null }[]> {
        return this.db.course.findMany({
            where: { isPublished: true, category: { not: null } },
            distinct: ['category'],
            select: { category: true },
            orderBy: { category: 'asc' },
        });
    }

    // ── Admin ──────────────────────────────────────────────────────────────

    async findAllAdmin(dto: QueryAdminCoursesDto) {
        const page  = dto.page  ?? 1;
        const limit = dto.limit ?? 20;
        const skip  = (page - 1) * limit;

        const where: Prisma.CourseWhereInput = {};

        if (dto.isPublished !== undefined) where.isPublished = dto.isPublished;
        if (dto.category) where.category = dto.category;
        if (dto.level)    where.level    = dto.level;

        if (dto.search) {
            where.OR = [
                { title:       { contains: dto.search, mode: 'insensitive' } },
                { description: { contains: dto.search, mode: 'insensitive' } },
            ];
        }

        const [data, total] = await Promise.all([
            this.db.course.findMany({
                where,
                include: {
                    ...COURSE_RELATIONS,
                    _count: { select: { enrollments: true, reviews: true } },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.db.course.count({ where }),
        ]);

        return {
            data,
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }

    async findByIdAdmin(id: string) {
        const course = await this.db.course.findUnique({
            where: { id },
            include: {
                trainer: {
                    select: {
                        id: true,
                        specialization: true,
                        bio: true,
                        user: { select: { fullName: true, email: true } },
                    },
                },
                branch: true,
                _count: { select: { enrollments: true, reviews: true } },
            },
        });

        if (!course) {
            throw new NotFoundException({ code: 'COURSE_NOT_FOUND', message: `Course ${id} not found` });
        }

        return course;
    }

    async update(id: string, dto: UpdateCourseDto) {
        // Verify exists first
        await this.findByIdAdmin(id);

        const data: Prisma.CourseUpdateInput = {};

        if (dto.title        !== undefined) data.title        = dto.title;
        if (dto.description  !== undefined) data.description  = dto.description;
        if (dto.category     !== undefined) data.category     = dto.category;
        if (dto.level        !== undefined) data.level        = dto.level;
        if (dto.deliveryMode !== undefined) data.deliveryMode = dto.deliveryMode;
        if (dto.capacity     !== undefined) data.capacity     = dto.capacity;
        if (dto.price        !== undefined) data.price        = dto.price;
        if (dto.currency     !== undefined) data.currency     = dto.currency;
        if (dto.isPublished  !== undefined) data.isPublished  = dto.isPublished;
        if (dto.lmsExternalId !== undefined) data.lmsExternalId = dto.lmsExternalId;

        if (dto.startDate !== undefined) data.startDate = new Date(dto.startDate);
        if (dto.endDate   !== undefined) data.endDate   = new Date(dto.endDate);

        if (dto.trainerId !== undefined) {
            data.trainer = dto.trainerId ? { connect: { id: dto.trainerId } } : { disconnect: true };
        }

        if (dto.branchId !== undefined) {
            data.branch = dto.branchId ? { connect: { id: dto.branchId } } : { disconnect: true };
        }

        return this.db.course.update({
            where: { id },
            data,
            include: COURSE_RELATIONS,
        });
    }
}
