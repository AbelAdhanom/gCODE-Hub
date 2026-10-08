import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import type { Multer } from 'multer';
import { VacanciesRepository } from './vacancies.repository';
import { CreateVacancyDto, UpdateVacancyDto, QueryVacancyDto, VacancyWithCategory, PaginatedVacancyResponse, InternshipApplicationDto } from './dto';
import { DatabaseService } from '../database/database.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CSVParser } from '../common/utils/csv-parser';
import { DuplicateChecker } from '../common/utils/duplicate-checker';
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
      let role = await this.db.role.findFirst({
        where: { name: { in: ['job_seeker', 'learner'] } },
      });
      if (!role) {
        role = await this.db.role.findFirst();
      }
      if (!role) {
        role = await this.db.role.create({
          data: {
            name: 'job_seeker',
            description: 'Applicant role',
          },
        });
      }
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
      const notesArray: string[] = [];
      if (dto.university) notesArray.push(`University: ${dto.university}${dto.major ? ` (${dto.major})` : ''}`);
      if (dto.yearOfStudy) notesArray.push(`Year of Study: ${dto.yearOfStudy}`);
      if (dto.gpa) notesArray.push(`GPA: ${dto.gpa}`);
      if (dto.skills) notesArray.push(`Skills: ${dto.skills}`);
      if (dto.availability) notesArray.push(`Availability: ${dto.availability}`);
      if (dto.portfolio) notesArray.push(`Portfolio: ${dto.portfolio}`);
      if (dto.linkedin) notesArray.push(`LinkedIn: ${dto.linkedin}`);
      if (dto.github) notesArray.push(`GitHub: ${dto.github}`);
      if (dto.motivation) notesArray.push(`Motivation: ${dto.motivation}`);

      const applicant = await this.db.vacancyApplicant.create({
        data: {
          vacancyId: vacancy.id,
          userId: user.id,
          cvUrl: dto.cvUrl,
          coverLetter: dto.coverLetter,
          notes: notesArray.length ? notesArray.join(' | ') : null,
          gender: dto.gender || 'Unspecified',
        },
      });

      if (dto.gender || dto.phone || dto.linkedin || dto.github) {
        await this.db.profile.upsert({
          where: { userId: user.id },
          create: {
            userId: user.id,
            firstName: dto.firstName,
            lastName: dto.lastName,
            phone: dto.phone,
            gender: dto.gender,
            linkedinUrl: dto.linkedin,
            githubUrl: dto.github,
          },
          update: {
            ...(dto.phone ? { phone: dto.phone } : {}),
            ...(dto.gender ? { gender: dto.gender } : {}),
            ...(dto.linkedin ? { linkedinUrl: dto.linkedin } : {}),
            ...(dto.github ? { githubUrl: dto.github } : {}),
          },
        }).catch(() => null);
      }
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
        if (vacancy.type === 'Internship') {
          await this.notificationsService.notifyNewInternship(vacancy.id, vacancy.title);
        } else {
          await this.notificationsService.notifyNewVacancy(vacancy.id, vacancy.title);
        }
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
      const existing = await this.repository.findById(id);
      const vacancy = await this.repository.update(id, dto);
      // Trigger notification if status changed to published
      if (existing.status !== 'published' && dto.status === 'published') {
        if (vacancy.type === 'Internship') {
          await this.notificationsService.notifyNewInternship(vacancy.id, vacancy.title);
        } else {
          await this.notificationsService.notifyNewVacancy(vacancy.id, vacancy.title);
        }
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
      if (vacancy.status !== 'published') {
        if (updated.type === 'Internship') {
          await this.notificationsService.notifyNewInternship(updated.id, updated.title);
        } else {
          await this.notificationsService.notifyNewVacancy(updated.id, updated.title);
        }
      }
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

  async bulkImport(file: Multer.File): Promise<any> {
    // Validate file
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    if (file.size > 10 * 1024 * 1024) {
      throw new BadRequestException('File size exceeds 10MB limit');
    }

    const validMimeTypes = [
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];

    if (!validMimeTypes.includes(file.mimetype) && !file.originalname.toLowerCase().endsWith('.csv')) {
      throw new BadRequestException('Invalid file type. Please upload a CSV or Excel file');
    }

    // Parse CSV
    const { data } = CSVParser.parseCSVToObjects(file.buffer);

    if (data.length === 0) {
      throw new BadRequestException('CSV file contains no data rows');
    }

    // Check batch duplicates within the import
    DuplicateChecker.checkBatchDuplicates(data, ['title', 'department'], false);

    // Validate each row and check for existing duplicates
    const requiredFields = ['title', 'department', 'location'];
    const records: any[] = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowIndex = i + 2; // +2 because row 1 is headers, and 0-indexed

      // Check required fields
      for (const field of requiredFields) {
        if (!row[field] || !row[field].trim()) {
          throw new BadRequestException(
            `Row ${rowIndex}: Missing required field '${field}'. Found: ${JSON.stringify(row)}`,
          );
        }
      }

      // Check for duplicates in database by title + department combination
      const existing = await this.db.vacancy.findFirst({
        where: {
          title: row.title?.trim(),
          department: row.department?.trim(),
        },
      });

      if (existing) {
        throw new BadRequestException(
          `Row ${rowIndex}: Duplicate found. A vacancy with title "${row.title}" in department "${row.department}" already exists.`,
        );
      }

      // Generate unique slug
      const slug = `${row.title}-${row.department}`.toLowerCase().replace(/\s+/g, '-');

      // Build record
      records.push({
        title: row.title?.trim(),
        titleAm: row.title_am?.trim() || null,
        slug: `${slug}-${Date.now()}`,
        description: row.description?.trim() || null,
        descriptionAm: row.description_am?.trim() || null,
        department: row.department?.trim(),
        type: row.type?.trim() || 'full-time',
        requiredEducation: row.required_education?.trim() || null,
        requiredExperience: row.required_experience?.trim() || null,
        salaryRange: row.salary?.trim() || null,
        location: row.location?.trim(),
        deadline: row.deadline ? new Date(row.deadline) : null,
        status: 'draft',
        categoryId: null,
      });
    }

    // Bulk insert in transaction
    const created = await this.db.$transaction(async (tx) => {
      const result = await tx.vacancy.createMany({
        data: records,
      });

      return result;
    });

    return {
      totalRows: data.length,
      importedCount: records.length,
      failedCount: 0,
      createdAt: new Date(),
    };
  }

  async bulkImportInternships(file: Multer.File): Promise<any> {
    // Validate file
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    if (file.size > 10 * 1024 * 1024) {
      throw new BadRequestException('File size exceeds 10MB limit');
    }

    const validMimeTypes = [
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];

    if (!validMimeTypes.includes(file.mimetype) && !file.originalname.toLowerCase().endsWith('.csv')) {
      throw new BadRequestException('Invalid file type. Please upload a CSV or Excel file');
    }

    // Parse CSV
    const { data } = CSVParser.parseCSVToObjects(file.buffer);

    if (data.length === 0) {
      throw new BadRequestException('CSV file contains no data rows');
    }

    // Check batch duplicates within the import
    DuplicateChecker.checkBatchDuplicates(data, ['title', 'department'], false);

    // Validate each row and check for existing duplicates
    const requiredFields = ['title', 'department', 'location'];
    const records: any[] = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowIndex = i + 2; // +2 because row 1 is headers, and 0-indexed

      // Check required fields
      for (const field of requiredFields) {
        if (!row[field] || !row[field].trim()) {
          throw new BadRequestException(
            `Row ${rowIndex}: Missing required field '${field}'. Found: ${JSON.stringify(row)}`,
          );
        }
      }

      // Check for duplicates in database by title + department combination
      const existing = await this.db.vacancy.findFirst({
        where: {
          title: row.title?.trim(),
          department: row.department?.trim(),
          type: 'Internship',
        },
      });

      if (existing) {
        throw new BadRequestException(
          `Row ${rowIndex}: Duplicate found. An internship with title "${row.title}" in department "${row.department}" already exists.`,
        );
      }

      // Generate unique slug
      const slug = `${row.title}-${row.department}`.toLowerCase().replace(/\s+/g, '-');

      // Build record
      records.push({
        title: row.title?.trim(),
        titleAm: row.title_am?.trim() || null,
        slug: `${slug}-${Date.now()}`,
        description: row.description?.trim() || null,
        descriptionAm: row.description_am?.trim() || null,
        department: row.department?.trim(),
        type: 'Internship',
        requiredEducation: row.required_education?.trim() || null,
        requiredExperience: row.required_experience?.trim() || null,
        salaryRange: row.salary?.trim() || null,
        location: row.location?.trim(),
        deadline: row.deadline ? new Date(row.deadline) : null,
        status: 'draft',
        categoryId: null,
      });
    }

    // Bulk insert in transaction
    const created = await this.db.$transaction(async (tx) => {
      const result = await tx.vacancy.createMany({
        data: records,
      });

      return result;
    });

    return {
      totalRows: data.length,
      importedCount: records.length,
      failedCount: 0,
      createdAt: new Date(),
    };
  }
}