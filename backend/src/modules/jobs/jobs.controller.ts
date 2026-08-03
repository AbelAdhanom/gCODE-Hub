import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-job.dto';
import { ApplyJobDto } from './dto/apply-job.dto';
import { UpdateApplicationStatusDto } from './dto/update-application-status.dto';
import { QueryJobsDto } from './dto/query-jobs.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';

@Controller('jobs')
export class JobsController {
    constructor(private jobsService: JobsService) { }

    // ─── Public: Browse published jobs ───────────────────────────────────────

    // GET /api/v1/jobs
    @Get()
    getPublishedJobs(@Query() query: QueryJobsDto) {
        return this.jobsService.getPublishedJobs(query);
    }

    // GET /api/v1/jobs/:id
    @Get(':id')
    getJobById(@Param('id') id: string) {
        return this.jobsService.getJobById(id);
    }

    // ─── Admin: Job Management ────────────────────────────────────────────────

    // POST /api/v1/jobs/admin
    @Post('admin')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(RoleName.admin, RoleName.staff)
    createJob(@Body() dto: CreateJobDto, @CurrentUser() user: any) {
        return this.jobsService.createJob(dto, user.id);
    }

    // GET /api/v1/jobs/admin/all
    @Get('admin/all')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(RoleName.admin, RoleName.staff)
    getAllJobs(@Query() query: QueryJobsDto) {
        return this.jobsService.getAllJobs(query);
    }

    // PATCH /api/v1/jobs/admin/:id
    @Patch('admin/:id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(RoleName.admin, RoleName.staff)
    updateJob(
        @Param('id') id: string,
        @Body() dto: Partial<CreateJobDto>,
        @CurrentUser() user: any,
    ) {
        return this.jobsService.updateJob(id, dto, user.id);
    }

    // DELETE /api/v1/jobs/admin/:id
    @Delete('admin/:id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(RoleName.admin)
    deleteJob(@Param('id') id: string, @CurrentUser() user: any) {
        return this.jobsService.deleteJob(id, user.id);
    }

    // GET /api/v1/jobs/admin/:id/applications
    @Get('admin/:id/applications')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(RoleName.admin, RoleName.staff)
    getApplicationsByJob(@Param('id') id: string) {
        return this.jobsService.getApplicationsByJob(id);
    }

    // PATCH /api/v1/jobs/admin/applications/:id/status
    @Patch('admin/applications/:id/status')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(RoleName.admin, RoleName.staff)
    updateApplicationStatus(
        @Param('id') id: string,
        @Body() dto: UpdateApplicationStatusDto,
        @CurrentUser() user: any,
    ) {
        return this.jobsService.updateApplicationStatus(id, dto, user.id);
    }

    // ─── Applicant: Applications ──────────────────────────────────────────────

    // POST /api/v1/jobs/:id/apply
    @Post(':id/apply')
    @UseGuards(JwtAuthGuard)
    applyForJob(
        @Param('id') id: string,
        @Body() dto: ApplyJobDto,
        @CurrentUser() user: any,
    ) {
        return this.jobsService.applyForJob(id, user.id, dto);
    }

    // GET /api/v1/jobs/my/applications
    @Get('my/applications')
    @UseGuards(JwtAuthGuard)
    getMyApplications(@CurrentUser() user: any) {
        return this.jobsService.getMyApplications(user.id);
    }

    // GET /api/v1/jobs/my/applications/:id
    @Get('my/applications/:id')
    @UseGuards(JwtAuthGuard)
    getApplicationById(@Param('id') id: string) {
        return this.jobsService.getApplicationById(id);
    }

    // DELETE /api/v1/jobs/my/applications/:id
    @Delete('my/applications/:id')
    @UseGuards(JwtAuthGuard)
    withdrawApplication(@Param('id') id: string, @CurrentUser() user: any) {
        return this.jobsService.withdrawApplication(id, user.id);
    }
}
