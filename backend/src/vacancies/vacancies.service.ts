import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { VacanciesRepository } from './vacancies.repository';
import { CreateVacancyDto, UpdateVacancyDto, QueryVacancyDto, VacancyWithCategory, PaginatedVacancyResponse, InternshipApplicationDto } from './dto';
import { DatabaseService } from '../database/database.service';
import { NotificationsService } from '../notifications/notifications.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class VacanciesService {
  constructor(
    private repository: VacanciesRepository,
    private db: DatabaseService,
    private notificationsService: NotificationsService,
  ) {}

  async submitInternshipApplication(vacancyIdOrSlug: string, dto: InternshipApplicationDto) {
    const vacancy = await this.db.vacancy.findFirst({
      where: { OR: [{ id: vacancyIdOrSlug }, { slug: vacancyIdOrSlug }] },
    });

    if (!vacancy || vacancy.type?.toLowerCase() !== 'internship') {
      throw new NotFoundException('Published internship vacancy not found.');
    }
    if (vacancy.status !== 'published' || (vacancy.deadline && vacancy.deadline < new Date())) {
      throw new BadRequestException('This internship is no longer accepting applications.');
    }

    const email = dto.email.toLowerCase().trim();
    let user = await this.db.user.findUnique({ where: { email } });
    if (!user) {
      const role = await this.db.role.findFirst({ where: { name: 'job_seeker' } });
      if (!role) throw new BadRequestException('Applicant role is not configured.');
      user = await this.db.user.create({
        data: {
          email,
          fullName: `${dto.firstName} ${dto.lastName}`.trim(),
          passwordHash: await bcrypt.hash(`Applicant-${Date.now()}-${Math.random()}`, 10),
          roleId: role.id,
          status: 'active',
          emailVerified: true,
        },
      });
    }

    try {
      const applicant = await this.db.vacancyApplicant.create({
        data: {
          vacancyId: vacancy.id,
          userId: user.id,
          cvUrl: dto.cvUrl,
          coverLetter: dto.coverLetter,
        },
      });
      await this.db.vacancy.update({ where: { id: vacancy.id }, data: { applicantCount: { increment: 1 } } });
      return {
        applicantId: applicant.id,
        vacancyId: vacancy.id,
        referenceNumber: `APP-${applicant.id.substring(0, 6).toUpperCase()}`,
      };
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && (error as { code: string }).code === 'P2002') {
        throw new ConflictException('You have already applied for this internship.');
      }
      throw error;
    }
  }

  async findInternships(query: QueryVacancyDto): Promise<PaginatedVacancyResponse> {
    const internshipQuery = { ...query, type: 'Internship' };
    return this.repository.findPublished(internshipQuery);
  }

  async findInternshipById(id: string): Promise<VacancyWithCategory> {
    const vacancy = await this.repository.findById(id);
    if (vacancy.type?.toLowerCase() !== 'internship') {
      throw new NotFoundException('Internship not found');
    }
    return vacancy;
  }

  async create(dto: CreateVacancyDto): Promise<VacancyWithCategory> {
    try {
      const vacancy = await this.repository.create(dto);
      // Trigger notification if published
      if (dto.status === 'published') {
        await this.notificationsService.notifyNewVacancy(vacancy.id, vacancy.title);
      }
      return vacancy;
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && (error as { code: string }).code === 'P2002') {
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
      const vacancy = await this.repository.update(id, dto);
      // Trigger notification if status changed to published
      if (dto.status === 'published') {
        await this.notificationsService.notifyNewVacancy(vacancy.id, vacancy.title);
      }
      return vacancy;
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
      const vacancy = await this.repository.findById(id);
      const updated = await this.repository.publish(id);
      // Trigger notification
      await this.notificationsService.notifyNewVacancy(updated.id, updated.title);
      return updated;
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
