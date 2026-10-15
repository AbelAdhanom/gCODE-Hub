import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateVacancyDto, UpdateVacancyDto, QueryVacancyDto, VacancyWithCategory, PaginatedVacancyResponse } from './dto';

@Injectable()
export class VacanciesRepository {
  constructor(private db: DatabaseService) {}

  async create(dto: CreateVacancyDto): Promise<VacancyWithCategory> {
    const vacancy = await this.db.vacancy.create({
      data: {
        title: dto.title,
        slug: this.generateSlug(dto.title),
        description: dto.description,
        department: dto.department,
        type: dto.type,
        requiredEducation: dto.requiredEducation,
        requiredExperience: dto.requiredExperience,
        salaryRange: dto.salaryRange,
        location: dto.location,
        imageUrl: dto.imageUrl,
        genderPreference: dto.genderPreference || 'any',
        tags: dto.tags || [],
        categoryId: dto.categoryId,
        deadline: dto.deadline ? new Date(dto.deadline) : null,
        status: dto.status || 'draft',
        publishedAt: dto.status === 'published' ? new Date() : null,
        closedAt: dto.status === 'closed' ? new Date() : null,
      },
      include: { category: true },
    });

    return this.mapToVacancyWithCategory(vacancy);
  }

  private async autoCloseExpiredVacancies(): Promise<void> {
    try {
      await this.db.vacancy.updateMany({
        where: {
          status: 'published',
          deadline: {
            lt: new Date(),
          },
        },
        data: {
          status: 'closed',
          closedAt: new Date(),
        },
      });
    } catch (e) {
      // Best-effort auto-close
    }
  }

  async findAll(query: QueryVacancyDto): Promise<PaginatedVacancyResponse> {
    await this.autoCloseExpiredVacancies();
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where = this.buildWhereClause(query);
    const orderBy = this.buildOrderBy(query);

    const [vacancies, total] = await Promise.all([
      this.db.vacancy.findMany({
        where,
        include: { category: true },
        orderBy,
        skip,
        take: limit,
      }),
      this.db.vacancy.count({ where }),
    ]);

    return {
      data: vacancies.map((v) => this.mapToVacancyWithCategory(v)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findPublished(query: QueryVacancyDto): Promise<PaginatedVacancyResponse> {
    await this.autoCloseExpiredVacancies();
    const modifiedQuery = { ...query, status: 'published' };
    return this.findAll(modifiedQuery);
  }

  async findById(id: string): Promise<VacancyWithCategory> {
    await this.autoCloseExpiredVacancies();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    const vacancy = await this.db.vacancy.findFirst({
      where: isUuid ? { OR: [{ id }, { slug: id }] } : { slug: id },
      include: { category: true },
    });
    if (!vacancy) {
      throw new Error(`Vacancy with ID ${id} not found`);
    }
    return this.mapToVacancyWithCategory(vacancy);
  }

  async findBySlug(slug: string): Promise<VacancyWithCategory> {
    await this.autoCloseExpiredVacancies();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
    const vacancy = await this.db.vacancy.findFirst({
      where: isUuid ? { OR: [{ id: slug }, { slug }] } : { slug },
      include: { category: true },
    });
    if (!vacancy) {
      throw new Error(`Vacancy with slug ${slug} not found`);
    }
    return this.mapToVacancyWithCategory(vacancy);
  }

  async update(id: string, dto: UpdateVacancyDto): Promise<VacancyWithCategory> {
    const updateData: any = {};

    if (dto.title) updateData.title = dto.title;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.department) updateData.department = dto.department;
    if (dto.type) updateData.type = dto.type;
    if (dto.requiredEducation) updateData.requiredEducation = dto.requiredEducation;
    if (dto.requiredExperience) updateData.requiredExperience = dto.requiredExperience;
    if (dto.salaryRange) updateData.salaryRange = dto.salaryRange;
    if (dto.location) updateData.location = dto.location;
    if (dto.imageUrl !== undefined) updateData.imageUrl = dto.imageUrl;
    if (dto.genderPreference !== undefined) updateData.genderPreference = dto.genderPreference;
    if (dto.tags) updateData.tags = dto.tags;
    if (dto.categoryId) updateData.categoryId = dto.categoryId;
    if (dto.deadline) updateData.deadline = new Date(dto.deadline);
    if (dto.status) {
      updateData.status = dto.status;
      if (dto.status === 'published') {
        updateData.publishedAt = new Date();
      } else if (dto.status === 'closed') {
        updateData.closedAt = new Date();
      }
    }

    const vacancy = await this.db.vacancy.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });

    return this.mapToVacancyWithCategory(vacancy);
  }

  async close(id: string): Promise<VacancyWithCategory> {
    const vacancy = await this.db.vacancy.update({
      where: { id },
      data: {
        status: 'closed',
        closedAt: new Date(),
      },
      include: { category: true },
    });

    return this.mapToVacancyWithCategory(vacancy);
  }

  async publish(id: string): Promise<VacancyWithCategory> {
    const vacancy = await this.db.vacancy.update({
      where: { id },
      data: {
        status: 'published',
        publishedAt: new Date(),
      },
      include: { category: true },
    });

    return this.mapToVacancyWithCategory(vacancy);
  }

  async delete(id: string): Promise<void> {
    await this.db.vacancy.delete({ where: { id } });
  }

  // ─────────────────────────────────────────────────────────────────
  // PRIVATE HELPERS
  // ─────────────────────────────────────────────────────────────────

  private buildWhereClause(query: QueryVacancyDto): any {
    const where: any = {};

    if (query.search) {
      where.OR = [
        { title: { contains: query.search} },
        { description: { contains: query.search} },
        { department: { contains: query.search} },
      ];
    }

    if (query.department) {
      where.department = { contains: query.department};
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }

    if (query.type) {
      where.type = { contains: query.type};
    }

    return where;
  }

  private buildOrderBy(query: QueryVacancyDto): any {
    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = (query.sortOrder || 'desc').toLowerCase();

    const validSortFields = ['createdAt', 'title', 'applicantCount', 'deadline'];
    const field = validSortFields.includes(sortBy) ? sortBy : 'createdAt';

    return { [field]: sortOrder === 'asc' ? 'asc' : 'desc' };
  }

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .slice(0, 100);
  }

  private mapToVacancyWithCategory(vacancy: any): VacancyWithCategory {
    const isPastDeadline = vacancy.deadline && new Date(vacancy.deadline) < new Date();
    const effectiveStatus = (vacancy.status === 'published' && isPastDeadline) ? 'closed' : vacancy.status;

    return {
      id: vacancy.id,
      title: vacancy.title,
      slug: vacancy.slug,
      description: vacancy.description,
      department: vacancy.department,
      type: vacancy.type,
      requiredEducation: vacancy.requiredEducation,
      requiredExperience: vacancy.requiredExperience,
      salaryRange: vacancy.salaryRange,
      location: vacancy.location,
      imageUrl: vacancy.imageUrl,
      genderPreference: vacancy.genderPreference,
      tags: (Array.isArray(vacancy.tags) ? vacancy.tags : []) as string[],
      status: effectiveStatus,
      publishedAt: vacancy.publishedAt,
      closedAt: effectiveStatus === 'closed' ? (vacancy.closedAt || vacancy.deadline || new Date()) : vacancy.closedAt,
      deadline: vacancy.deadline,
      applicantCount: vacancy.applicantCount,
      category: vacancy.category
        ? {
            id: vacancy.category.id,
            name: vacancy.category.name,
            slug: vacancy.category.slug,
          }
        : undefined,
      createdAt: vacancy.createdAt,
      updatedAt: vacancy.updatedAt,
    };
  }
}
