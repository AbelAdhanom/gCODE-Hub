import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateApplicantDto, UpdateApplicantDto, QueryApplicantDto, ApplicantWithUser, PaginatedApplicantResponse, PipelineCountByStage } from './dto';

@Injectable()
export class ApplicantsRepository {
  constructor(private db: DatabaseService) {}

  async create(dto: CreateApplicantDto): Promise<ApplicantWithUser> {
    const applicant = await this.db.vacancyApplicant.create({
      data: {
        vacancyId: dto.vacancyId,
        userId: dto.userId,
        cvUrl: dto.cvUrl,
        coverLetter: dto.coverLetter,
        interviewDates: dto.interviewDates ? dto.interviewDates.map((d) => new Date(d)) : [],
        status: 'submitted',
        pipelineStage: 'applied',
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            profile: {
              select: {
                phone: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    // Increment applicant count in vacancy
    await this.db.vacancy.update({
      where: { id: dto.vacancyId },
      data: { applicantCount: { increment: 1 } },
    });

    return this.mapToApplicantWithUser(applicant);
  }

  async findAll(query: QueryApplicantDto): Promise<PaginatedApplicantResponse> {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where = this.buildWhereClause(query);
    const orderBy = this.buildOrderBy(query);

    const [applicants, total] = await Promise.all([
      this.db.vacancyApplicant.findMany({
        where,
        include: {
          vacancy: {
            select: {
              id: true,
              title: true,
              department: true,
            },
          },
          user: {
            select: {
              id: true,
              email: true,
              fullName: true,
              profile: {
                select: {
                  phone: true,
                  avatarUrl: true,
                },
              },
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      this.db.vacancyApplicant.count({ where }),
    ]);

    return {
      data: applicants.map((a) => this.mapToApplicantWithUser(a)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findByVacancyId(vacancyId: string, query: QueryApplicantDto): Promise<PaginatedApplicantResponse> {
    const modifiedQuery = { ...query, vacancyId };
    return this.findAll(modifiedQuery);
  }

  async findById(id: string): Promise<ApplicantWithUser> {
    const applicant = await this.db.vacancyApplicant.findUniqueOrThrow({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            profile: {
              select: {
                phone: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    return this.mapToApplicantWithUser(applicant);
  }

  async updatePipelineStage(id: string, newStage: string, notes?: string): Promise<ApplicantWithUser> {
    const oldApplicant = await this.db.vacancyApplicant.findUniqueOrThrow({ where: { id } });

    const applicant = await this.db.vacancyApplicant.update({
      where: { id },
      data: {
        pipelineStage: newStage,
        statusChangedAt: new Date(),
        notes: notes || oldApplicant.notes,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            profile: {
              select: {
                phone: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    // Log activity
    await this.db.vacancyApplicantActivity.create({
      data: {
        applicantId: id,
        actionType: 'status_changed',
        description: `Pipeline stage changed from ${oldApplicant.pipelineStage} to ${newStage}`,
      },
    });

    return this.mapToApplicantWithUser(applicant);
  }

  async updateStatus(id: string, status: string, notes?: string): Promise<ApplicantWithUser> {
    const applicant = await this.db.vacancyApplicant.update({
      where: { id },
      data: {
        status: status as any,
        statusChangedAt: new Date(),
        notes: notes,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            profile: {
              select: {
                phone: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    return this.mapToApplicantWithUser(applicant);
  }

  async updateRating(id: string, rating: number): Promise<ApplicantWithUser> {
    const applicant = await this.db.vacancyApplicant.update({
      where: { id },
      data: { rating },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            profile: {
              select: {
                phone: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    // Log activity
    await this.db.vacancyApplicantActivity.create({
      data: {
        applicantId: id,
        actionType: 'rating_updated',
        description: `Rating updated to ${rating}`,
      },
    });

    return this.mapToApplicantWithUser(applicant);
  }

  async addNote(id: string, note: string): Promise<ApplicantWithUser> {
    const applicant = await this.db.vacancyApplicant.findUniqueOrThrow({ where: { id } });
    const updatedNotes = applicant.notes ? `${applicant.notes}\n---\n${note}` : note;

    const updated = await this.db.vacancyApplicant.update({
      where: { id },
      data: { notes: updatedNotes },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            profile: {
              select: {
                phone: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    // Log activity
    await this.db.vacancyApplicantActivity.create({
      data: {
        applicantId: id,
        actionType: 'note_added',
        description: note,
      },
    });

    return this.mapToApplicantWithUser(updated);
  }

  async scheduleInterview(id: string, interviewDate: string): Promise<ApplicantWithUser> {
    const applicant = await this.db.vacancyApplicant.findUniqueOrThrow({ where: { id } });
    const newDate = new Date(interviewDate);
    const existingDates = Array.isArray(applicant.interviewDates) ? (applicant.interviewDates as any[]) : [];

    const updated = await this.db.vacancyApplicant.update({
      where: { id },
      data: {
        interviewDates: [...existingDates, newDate],
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            profile: {
              select: {
                phone: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    // Log activity
    await this.db.vacancyApplicantActivity.create({
      data: {
        applicantId: id,
        actionType: 'interview_scheduled',
        description: `Interview scheduled for ${interviewDate}`,
      },
    });

    return this.mapToApplicantWithUser(updated);
  }

  async getPipelineStats(vacancyId: string): Promise<PipelineCountByStage> {
    const stages = ['applied', 'shortlisted', 'interviewed', 'offered', 'rejected', 'hired'];
    const counts: any = {};

    for (const stage of stages) {
      const where: any = { pipelineStage: stage };
      if (vacancyId && vacancyId !== 'all') {
        where.vacancyId = vacancyId;
      }
      counts[stage] = await this.db.vacancyApplicant.count({ where });
    }

    return counts;
  }

  async delete(id: string): Promise<void> {
    const applicant = await this.db.vacancyApplicant.findUniqueOrThrow({ where: { id } });

    // Decrement applicant count
    await this.db.vacancy.update({
      where: { id: applicant.vacancyId },
      data: { applicantCount: { decrement: 1 } },
    });

    await this.db.vacancyApplicant.delete({ where: { id } });
  }

  // ─────────────────────────────────────────────────────────────────
  // PRIVATE HELPERS
  // ─────────────────────────────────────────────────────────────────

  private buildWhereClause(query: QueryApplicantDto): any {
    const where: any = {};

    if (query.vacancyId && query.vacancyId !== 'all') {
      where.vacancyId = query.vacancyId;
    }

    if (query.pipelineStage) {
      where.pipelineStage = query.pipelineStage;
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.search) {
      where.OR = [
        { user: { fullName: { contains: query.search} } },
        { user: { email: { contains: query.search} } },
      ];
    }

    return where;
  }

  private buildOrderBy(query: QueryApplicantDto): any {
    const sortBy = query.sortBy || 'appliedAt';
    const sortOrder = (query.sortOrder || 'desc').toLowerCase();

    const validSortFields = ['appliedAt', 'rating', 'pipelineStage'];
    const field = validSortFields.includes(sortBy) ? sortBy : 'appliedAt';

    return { [field]: sortOrder === 'asc' ? 'asc' : 'desc' };
  }

  private mapToApplicantWithUser(applicant: any): ApplicantWithUser {
    return {
      id: applicant.id,
      vacancyId: applicant.vacancyId,
      vacancy: applicant.vacancy,
      userId: applicant.userId,
      user: applicant.user,
      cvUrl: applicant.cvUrl,
      coverLetter: applicant.coverLetter,
      status: applicant.status,
      pipelineStage: applicant.pipelineStage,
      rating: applicant.rating,
      notes: applicant.notes,
      interviewDates: Array.isArray(applicant.interviewDates) ? applicant.interviewDates : [],
      appliedAt: applicant.appliedAt,
      updatedAt: applicant.updatedAt,
      statusChangedAt: applicant.statusChangedAt,
    };
  }
}
