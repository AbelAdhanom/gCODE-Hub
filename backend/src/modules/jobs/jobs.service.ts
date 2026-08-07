import { Injectable } from '@nestjs/common';
import { ApplicationStatus } from '@prisma/client';
import { JobsRepository } from './jobs.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateJobDto } from './dto/create-job.dto';
import { ApplyJobDto } from './dto/apply-job.dto';
import { UpdateApplicationStatusDto } from './dto/update-application-status.dto';
import { QueryJobsDto } from './dto/query-jobs.dto';

@Injectable()
export class JobsService {
    constructor(
        private repo: JobsRepository,
        private auditLogs: AuditLogsService,
        private notifications: NotificationsService,
    ) { }

    // ─── Admin: Job Management ───────────────────────────────────────────────

    async createJob(dto: CreateJobDto, actorId: string) {
        const job = await this.repo.createJob(dto);
        await this.auditLogs.record({
            actorId,
            action: 'create',
            entity: 'job',
            entityId: job.id,
        });
        return { success: true, message: 'Job created successfully.', data: job };
    }

    async getAllJobs(query: QueryJobsDto) {
        return this.repo.findAllJobs(query);
    }

    async getJobById(id: string) {
        return this.repo.findJobById(id);
    }

    async updateJob(id: string, dto: Partial<CreateJobDto>, actorId: string) {
        const job = await this.repo.updateJob(id, dto);
        await this.auditLogs.record({
            actorId,
            action: 'update',
            entity: 'job',
            entityId: job.id,
            changes: dto as Record<string, unknown>,
        });
        return { success: true, message: 'Job updated successfully.', data: job };
    }

    async deleteJob(id: string, actorId: string) {
        await this.repo.deleteJob(id);
        await this.auditLogs.record({
            actorId,
            action: 'delete',
            entity: 'job',
            entityId: id,
        });
        return { success: true, message: 'Job deleted successfully.' };
    }

    // ─── Public: Browse Published Jobs ───────────────────────────────────────

    async getPublishedJobs(query: QueryJobsDto) {
        return this.repo.findAllJobs({ ...query, isPublished: true });
    }

    // ─── Applicant: Job Applications ─────────────────────────────────────────

    async applyForJob(jobId: string, userId: string, dto: ApplyJobDto) {
        const application = await this.repo.applyForJob(jobId, userId, dto.cvUrl, dto.coverLetter);

        await this.auditLogs.record({
            actorId: userId,
            action: 'create',
            entity: 'job_application',
            entityId: application.id,
        });

        // Send confirmation email with reference number — fire and forget
        this.notifications.sendApplicationConfirmationEmail(
            application.user.email,
            application.user.fullName ?? 'Applicant',
            application.job.title,
            application.id,
        ).catch(() => { /* email failure must not break the response */ });

        return {
            success: true,
            message: 'Application submitted successfully. A confirmation email has been sent.',
            data: {
                referenceNumber: application.id,
                jobTitle: application.job.title,
                status: application.status,
                appliedAt: application.appliedAt,
            },
        };
    }

    async getMyApplications(userId: string) {
        const applications = await this.repo.findMyApplications(userId);
        return { success: true, data: applications };
    }

    async getApplicationById(id: string) {
        return this.repo.findApplicationById(id);
    }

    async withdrawApplication(id: string, userId: string) {
        await this.repo.withdrawApplication(id, userId);
        return { success: true, message: 'Application withdrawn successfully.' };
    }

    // ─── Admin: Application Management ───────────────────────────────────────

    async getApplicationsByJob(jobId: string) {
        const applications = await this.repo.findApplicationsByJob(jobId);
        return { success: true, data: applications };
    }

    async updateApplicationStatus(id: string, dto: UpdateApplicationStatusDto, actorId: string) {
        const application = await this.repo.updateApplicationStatus(id, dto.status as ApplicationStatus);
        await this.auditLogs.record({
            actorId,
            action: 'update',
            entity: 'job_application',
            entityId: id,
            changes: { status: dto.status },
        });
        return { success: true, message: 'Application status updated.', data: application };
    }
}
