import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { ApplicantsRepository } from './applicants.repository';
import { CreateApplicantDto, UpdateApplicantDto, QueryApplicantDto, ApplicantWithUser, PaginatedApplicantResponse, PipelineCountByStage } from './dto';

@Injectable()
export class ApplicantsService {
  constructor(private repository: ApplicantsRepository) {}

  async create(dto: CreateApplicantDto): Promise<ApplicantWithUser> {
    try {
      return await this.repository.create(dto);
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('Applicant already exists for this vacancy');
      }
      throw error;
    }
  }

  async findAll(query: QueryApplicantDto): Promise<PaginatedApplicantResponse> {
    return this.repository.findAll(query);
  }

  async findByVacancyId(vacancyId: string, query: QueryApplicantDto): Promise<PaginatedApplicantResponse> {
    if (vacancyId === 'all') {
      return this.repository.findAll(query);
    }
    return this.repository.findByVacancyId(vacancyId, query);
  }

  async findById(id: string): Promise<ApplicantWithUser> {
    try {
      return await this.repository.findById(id);
    } catch (error) {
      throw new NotFoundException(`Applicant with ID ${id} not found`);
    }
  }

  async updatePipelineStage(id: string, newStage: string, notes?: string): Promise<ApplicantWithUser> {
    try {
      return await this.repository.updatePipelineStage(id, newStage, notes);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new NotFoundException(`Applicant with ID ${id} not found`);
    }
  }

  async updateStatus(id: string, status: string, notes?: string): Promise<ApplicantWithUser> {
    try {
      return await this.repository.updateStatus(id, status, notes);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new NotFoundException(`Applicant with ID ${id} not found`);
    }
  }

  async updateRating(id: string, rating: number): Promise<ApplicantWithUser> {
    try {
      return await this.repository.updateRating(id, rating);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new NotFoundException(`Applicant with ID ${id} not found`);
    }
  }

  async addNote(id: string, note: string): Promise<ApplicantWithUser> {
    try {
      return await this.repository.addNote(id, note);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new NotFoundException(`Applicant with ID ${id} not found`);
    }
  }

  async scheduleInterview(id: string, interviewDate: string): Promise<ApplicantWithUser> {
    try {
      return await this.repository.scheduleInterview(id, interviewDate);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new NotFoundException(`Applicant with ID ${id} not found`);
    }
  }

  async getPipelineStats(vacancyId: string): Promise<PipelineCountByStage> {
    return this.repository.getPipelineStats(vacancyId);
  }

  async delete(id: string): Promise<void> {
    try {
      await this.repository.findById(id);
      await this.repository.delete(id);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new NotFoundException(`Applicant with ID ${id} not found`);
    }
  }
}
