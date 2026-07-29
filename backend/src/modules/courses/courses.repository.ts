import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { QueryCoursesDto } from './dto/query-courses.dto';

@Injectable()
export class CoursesRepository {
    constructor(private db: DatabaseService) {}

    findAll(filters: QueryCoursesDto) {
        return this.db.course.findMany({
            where: {
                isPublished: true,
                ...(filters.category && { category: filters.category }),
                ...(filters.level && { level: filters.level }),
                ...(filters.deliveryMode && { deliveryMode: filters.deliveryMode }),
            },
            include: {
                trainer: {
                    select: {
                        id: true,
                        specialization: true,
                        user: { select: { fullName: true } },
                    },
                },
                branch: { select: { id: true, name: true, city: true } },
            },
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
                    where: { rating: { not: undefined } },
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
}
