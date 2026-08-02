import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, UserStatus } from '@prisma/client';
import { DatabaseService } from '../../database/database.service';
import { QueryUsersDto } from './dto/query-users.dto';

// Fields returned for every user in list and detail responses
const USER_SELECT = {
    id: true,
    email: true,
    fullName: true,
    status: true,
    emailVerified: true,
    lastLoginAt: true,
    failedLoginAttempts: true,
    createdAt: true,
    updatedAt: true,
    role: { select: { id: true, name: true } },
    branch: { select: { id: true, name: true, city: true } },
    profile: {
        select: {
            firstName: true,
            lastName: true,
            phone: true,
            avatarUrl: true,
        },
    },
} satisfies Prisma.UserSelect;

@Injectable()
export class UsersRepository {
    constructor(private db: DatabaseService) {}

    async findAll(dto: QueryUsersDto) {
        const page  = dto.page  ?? 1;
        const limit = dto.limit ?? 20;
        const skip  = (page - 1) * limit;

        // Build dynamic where clause
        const where: Prisma.UserWhereInput = {};

        if (dto.status) where.status = dto.status;

        if (dto.role) {
            where.role = { name: dto.role };
        }

        if (dto.search) {
            const q = dto.search;
            where.OR = [
                { email:    { contains: q, mode: 'insensitive' } },
                { fullName: { contains: q, mode: 'insensitive' } },
            ];
        }

        const [data, total] = await Promise.all([
            this.db.user.findMany({
                where,
                select: USER_SELECT,
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.db.user.count({ where }),
        ]);

        return {
            data,
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }

    async findById(id: string) {
        const user = await this.db.user.findUnique({
            where: { id },
            select: {
                ...USER_SELECT,
                // Extra detail fields for single-user view
                lockedUntil: true,
                _count: {
                    select: {
                        enrollments: true,
                        jobApplications: true,
                        auditLogs: true,
                    },
                },
            },
        });

        if (!user) {
            throw new NotFoundException({ code: 'USER_NOT_FOUND', message: `User ${id} not found` });
        }

        return user;
    }

    async updateStatus(id: string, status: UserStatus) {
        const user = await this.db.user.findUnique({ where: { id } });
        if (!user) {
            throw new NotFoundException({ code: 'USER_NOT_FOUND', message: `User ${id} not found` });
        }

        return this.db.user.update({
            where: { id },
            data: { status },
            select: { id: true, email: true, fullName: true, status: true },
        });
    }
}
