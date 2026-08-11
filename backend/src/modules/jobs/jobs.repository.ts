import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { ApplicationStatus } from '@prisma/client';
import { DatabaseService } from '../../database/database.service';
import { CreateJobDto } from './dto/create-job.dto';
import { QueryJobsDto } from './dto/query-jobs.dto';

@Injectable()
export class JobsRepository {
    constructor(private db: DatabaseService) { }

    // ─── Jobs ────────────────────────────────────────────────────────────────

    async createJob(dto: CreateJobDto) {
        return this.db.job.create({
            data: {
                title: dto.title,
                slug: dto.slug,
                description: dto.description,
                requirements: dto.requirements,
                type: dto.type,
                isPublished: dto.isPublished ?? false,
                deadline: dto.deadline ? new Date(dto.deadline) : null,
            },
        });
    }

    async findAllJobs(query: QueryJobsDto) {
        const { search, type, isPublished, page = 1, limit = 10 } = query;
        const skip = (page - 1) * limit;

        const where: any = {};
        if (search) {
            where.OR = [
                { title: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
            ];
        }
        if (type) where.type = type;
        if (isPublished !== undefined) where.isPublished = isPublished;

        const [data, total] = await Promise.all([
            this.db.job.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.db.job.count({ where }),
        ]);

        return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
    }

    async findJobById(id: string) {
        const job = await this.db.job.findUnique({ where: { id } });
        if (!job) throw new NotFoundException('Job not found');
        return job;
    }

    async updateJob(id: string, data: Partial<CreateJobDto>) {
        await this.findJobById(id);
        return this.db.job.update({
            where: { id },
            data: {
                ...data,
                deadline: data.deadline ? new Date(data.deadline) : undefined,
            },
        });
    }

    async deleteJob(id: string) {
        await this.findJobById(id);
        return this.db.job.delete({ where: { id } });
    }

    // ─── Applications ────────────────────────────────────────────────────────

    async applyForJob(jobId: string, userId: string, cvUrl?: string, coverLetter?: string) {
        await this.findJobById(jobId);

        const existing = await this.db.jobApplication.findUnique({
            where: { jobId_userId: { jobId, userId } },
        });
        if (existing) throw new ConflictException('You have already applied for this job');

        return this.db.jobApplication.create({
            data: { jobId, userId, cvUrl, coverLetter, status: ApplicationStatus.submitted },
            include: {
                job: { select: { title: true, slug: true } },
                user: { select: { email: true, fullName: true } },
            },
        });
    }

    async findMyApplications(userId: string) {
        return this.db.jobApplication.findMany({
            where: { userId },
            include: { job: { select: { id: true, title: true, type: true, deadline: true } } },
            orderBy: { appliedAt: 'desc' },
        });
    }

    async findApplicationsByJob(jobId: string) {
        await this.findJobById(jobId);
        return this.db.jobApplication.findMany({
            where: { jobId },
            include: { user: { select: { id: true, fullName: true, email: true } } },
            orderBy: { appliedAt: 'desc' },
        });
    }

    async findApplicationById(id: string) {
        const app = await this.db.jobApplication.findUnique({
            where: { id },
            include: {
                job: { select: { id: true, title: true } },
                user: { select: { id: true, fullName: true, email: true } },
            },
        });
        if (!app) throw new NotFoundException('Application not found');
        return app;
    }

    async updateApplicationStatus(id: string, status: ApplicationStatus) {
        await this.findApplicationById(id);
        return this.db.jobApplication.update({
            where: { id },
            data: { status },
        });
    }

    async withdrawApplication(id: string, userId: string) {
        const app = await this.findApplicationById(id);
        if (app.userId !== userId) throw new NotFoundException('Application not found');
        if (app.status !== ApplicationStatus.submitted) {
            throw new ConflictException('Only submitted applications can be withdrawn');
        }
        return this.db.jobApplication.delete({ where: { id } });
    }
}
