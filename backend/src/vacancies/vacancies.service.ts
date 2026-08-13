import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { VacanciesRepository } from './vacancies.repository';
import { CreateVacancyDto, UpdateVacancyDto, QueryVacancyDto, VacancyWithCategory, PaginatedVacancyResponse } from './dto';

@Injectable()
export class VacanciesService {
  constructor(private repository: VacanciesRepository) {}

  async create(dto: CreateVacancyDto): Promise<VacancyWithCategory> {
    try {
      return await this.repository.create(dto);
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('Vacancy with this title already exists');
      }
      throw error;
    }
  }

  async findAll(query: QueryVacancyDto): Promise<PaginatedVacancyResponse> {
    return this.repository.findAll(query);
  }

  async findPublished(query: QueryVacancyDto): Promise<PaginatedVacancyResponse> {
    return this.repository.findPublished(query);
  }

  async findById(id: string): Promise<VacancyWithCategory> {
    try {
      return await this.repository.findById(id);
    } catch (error) {
      throw new NotFoundException(`Vacancy with ID ${id} not found`);
    }
  }

  async findBySlug(slug: string): Promise<VacancyWithCategory> {
    try {
      return await this.repository.findBySlug(slug);
    } catch (error) {
      throw new NotFoundException(`Vacancy with slug ${slug} not found`);
    }
  }

  async update(id: string, dto: UpdateVacancyDto): Promise<VacancyWithCategory> {
    try {
      await this.repository.findById(id);
      return await this.repository.update(id, dto);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new NotFoundException(`Vacancy with ID ${id} not found`);
    }
  }

  async close(id: string): Promise<VacancyWithCategory> {
    try {
      await this.repository.findById(id);
      return await this.repository.close(id);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new NotFoundException(`Vacancy with ID ${id} not found`);
    }
  }

  async publish(id: string): Promise<VacancyWithCategory> {
    try {
      await this.repository.findById(id);
      return await this.repository.publish(id);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new NotFoundException(`Vacancy with ID ${id} not found`);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.repository.findById(id);
      await this.repository.delete(id);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new NotFoundException(`Vacancy with ID ${id} not found`);
    }
  }
}
