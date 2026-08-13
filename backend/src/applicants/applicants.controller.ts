import { Controller, Get, Post, Patch, Delete, Body, Param, Query, HttpCode, UseGuards } from '@nestjs/common';
import { ApplicantsService } from './applicants.service';
import { CreateApplicantDto, UpdateApplicantDto, QueryApplicantDto, ApplicantWithUser, PaginatedApplicantResponse, PipelineCountByStage } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@Controller('v1/admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class ApplicantsController {
  constructor(private service: ApplicantsService) {}

  @Get('vacancies/:vacancyId/applicants')
  @HttpCode(200)
  async findByVacancy(
    @Param('vacancyId') vacancyId: string,
    @Query() query: QueryApplicantDto,
  ): Promise<{ success: boolean; message: string; data: PaginatedApplicantResponse }> {
    const data = (vacancyId === 'all')
      ? await this.service.findAll(query)
      : await this.service.findByVacancyId(vacancyId, query);
    return {
      success: true,
      message: 'Applicants retrieved successfully',
      data,
    };
  }

  @Get('vacancies/:vacancyId/applicants/stats')
  @HttpCode(200)
  async getPipelineStats(@Param('vacancyId') vacancyId: string): Promise<{ success: boolean; message: string; data: PipelineCountByStage }> {
    const data = await this.service.getPipelineStats(vacancyId);
    return {
      success: true,
      message: 'Pipeline statistics retrieved successfully',
      data,
    };
  }

  @Get('vacancies/:vacancyId/applicants/:applicantId')
  @HttpCode(200)
  async findById(@Param('applicantId') applicantId: string): Promise<{ success: boolean; message: string; data: ApplicantWithUser }> {
    const data = await this.service.findById(applicantId);
    return {
      success: true,
      message: 'Applicant retrieved successfully',
      data,
    };
  }

  @Post()
  @HttpCode(201)
  async create(@Body() dto: CreateApplicantDto): Promise<{ success: boolean; message: string; data: ApplicantWithUser }> {
    const data = await this.service.create(dto);
    return {
      success: true,
      message: 'Applicant created successfully',
      data,
    };
  }

  @Patch(':applicantId/stage')
  @HttpCode(200)
  async updatePipelineStage(
    @Param('applicantId') applicantId: string,
    @Body() body: { stage: string; notes?: string },
  ): Promise<{ success: boolean; message: string; data: ApplicantWithUser }> {
    const data = await this.service.updatePipelineStage(applicantId, body.stage, body.notes);
    return {
      success: true,
      message: 'Pipeline stage updated successfully',
      data,
    };
  }

  @Patch(':applicantId/status')
  @HttpCode(200)
  async updateStatus(
    @Param('applicantId') applicantId: string,
    @Body() body: { status: string; notes?: string },
  ): Promise<{ success: boolean; message: string; data: ApplicantWithUser }> {
    const data = await this.service.updateStatus(applicantId, body.status, body.notes);
    return {
      success: true,
      message: 'Application status updated successfully',
      data,
    };
  }

  @Patch(':applicantId/rating')
  @HttpCode(200)
  async updateRating(
    @Param('applicantId') applicantId: string,
    @Body() body: { rating: number },
  ): Promise<{ success: boolean; message: string; data: ApplicantWithUser }> {
    const data = await this.service.updateRating(applicantId, body.rating);
    return {
      success: true,
      message: 'Applicant rating updated successfully',
      data,
    };
  }

  @Patch(':applicantId/note')
  @HttpCode(200)
  async addNote(
    @Param('applicantId') applicantId: string,
    @Body() body: { note: string },
  ): Promise<{ success: boolean; message: string; data: ApplicantWithUser }> {
    const data = await this.service.addNote(applicantId, body.note);
    return {
      success: true,
      message: 'Note added successfully',
      data,
    };
  }

  @Patch(':applicantId/interview')
  @HttpCode(200)
  async scheduleInterview(
    @Param('applicantId') applicantId: string,
    @Body() body: { interviewDate: string },
  ): Promise<{ success: boolean; message: string; data: ApplicantWithUser }> {
    const data = await this.service.scheduleInterview(applicantId, body.interviewDate);
    return {
      success: true,
      message: 'Interview scheduled successfully',
      data,
    };
  }

  @Delete(':applicantId')
  @HttpCode(200)
  async delete(@Param('applicantId') applicantId: string): Promise<{ success: boolean; message: string }> {
    await this.service.delete(applicantId);
    return {
      success: true,
      message: 'Applicant deleted successfully',
    };
  }
}
