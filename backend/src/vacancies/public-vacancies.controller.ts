import { Controller, Get, Post, Query, Param, Body, HttpCode, NotFoundException, BadRequestException, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { VacanciesService } from './vacancies.service';
import { QueryVacancyDto, PaginatedVacancyResponse, VacancyWithCategory, InternshipApplicationDto, VacancyApplicationDto } from './dto';
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcrypt';

@Controller('v1/public/vacancies')
export class PublicVacanciesController {
  constructor(
    private service: VacanciesService,
    private db: DatabaseService,
  ) {}

  @Get()
  @HttpCode(200)
  async findAll(@Query() query: QueryVacancyDto): Promise<{ success: boolean; message: string; data: PaginatedVacancyResponse }> {
    const data = await this.service.findPublished(query);
    return {
      success: true,
      message: 'Vacancies retrieved successfully',
      data,
    };
  }

  @Get('internships')
  @HttpCode(200)
  async findInternships(@Query() query: QueryVacancyDto): Promise<{ success: boolean; message: string; data: PaginatedVacancyResponse }> {
    const internshipQuery = { ...query, type: 'internship' };
    const data = await this.service.findPublished(internshipQuery);
    return {
      success: true,
      message: 'Internships retrieved successfully',
      data,
    };
  }

  @Get('internships/:id')
  @HttpCode(200)
  async findInternshipById(@Param('id') id: string): Promise<{ success: boolean; message: string; data: VacancyWithCategory }> {
    const vacancy = await this.service.findById(id);
    if (vacancy.type?.toLowerCase() !== 'internship') {
      throw new NotFoundException('Internship not found');
    }
    return {
      success: true,
      message: 'Internship retrieved successfully',
      data: vacancy,
    };
  }

  @Post('internships/:id/applications')
  @HttpCode(201)
  async applyToInternship(
    @Param('id') internshipId: string,
    @Body() dto: InternshipApplicationDto,
  ) {
    const data = await this.service.submitInternshipApplication(internshipId, dto);
    return {
      success: true,
      message: 'Internship application submitted successfully',
      data,
    };
  }

  @Get(':slug')
  @HttpCode(200)
  async findBySlug(@Param('slug') slug: string): Promise<{ success: boolean; message: string; data: VacancyWithCategory }> {
    const data = await this.service.findBySlug(slug);
    return {
      success: true,
      message: 'Vacancy retrieved successfully',
      data,
    };
  }

  @Post(':id/apply')
  @HttpCode(201)
  async applyForVacancy(
    @Param('id') vacancyId: string,
    @Body() body: VacancyApplicationDto,
  ) {
    const { firstName, lastName, email, phone, gender, portfolio, coverLetter, cvUrl } = body;

    // 1. Find vacancy (by ID or Slug or fallback safely)
    const isUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(vacancyId);
    const vacancy = await this.db.vacancy.findFirst({
      where: isUuid
        ? { OR: [{ id: vacancyId }, { slug: vacancyId }] }
        : { slug: vacancyId },
    });

    if (!vacancy) {
      throw new NotFoundException(`Vacancy not found: ${vacancyId}`);
    }

    if (vacancy.status === 'closed' || (vacancy.deadline && new Date(vacancy.deadline) < new Date())) {
      throw new BadRequestException('This vacancy has closed and is no longer accepting applications.');
    }

    if (vacancy.status !== 'published') {
      throw new BadRequestException('This vacancy is not currently open for applications.');
    }

    // 2. Find or create user
    const emailLower = email.toLowerCase().trim();
    let user = await this.db.user.findUnique({ where: { email: emailLower } });
    
    if (!user) {
      let role = await this.db.role.findFirst({ where: { name: 'learner' } });
      if (!role) {
        role = await this.db.role.findFirst();
      }

      const fullName = `${firstName || ''} ${lastName || ''}`.trim() || emailLower.split('@')[0];
      const hashedPassword = await bcrypt.hash('Applicant123!', 10);
      
      user = await this.db.user.create({
        data: {
          email: emailLower,
          fullName,
          passwordHash: hashedPassword,
          roleId: role ? role.id : 1,
          status: 'active',
          emailVerified: true,
        },
      });

      try {
        await this.db.profile.create({
          data: {
            userId: user.id,
            firstName: firstName || 'Applicant',
            lastName: lastName || 'User',
            phone: phone || '',
            gender: gender || undefined,
            bio: portfolio ? `Portfolio: ${portfolio}` : undefined,
          },
        });
      } catch (profileErr) {
        // ignore profile creation errors if any
      }
    }

    // 3. Create or find applicant record
    let applicant = await this.db.vacancyApplicant.findUnique({
      where: {
        vacancyId_userId: {
          vacancyId: vacancy.id,
          userId: user.id,
        },
      },
    });

    if (!applicant) {
      applicant = await this.db.vacancyApplicant.create({
        data: {
          vacancyId: vacancy.id,
          userId: user.id,
          coverLetter: coverLetter || '',
          cvUrl: cvUrl || '',
          gender: gender || undefined,
          status: 'submitted',
          pipelineStage: 'applied',
        },
      });

      await this.db.vacancy.update({
        where: { id: vacancy.id },
        data: { applicantCount: { increment: 1 } },
      });
    }

    return {
      success: true,
      message: 'Application submitted successfully',
      data: {
        applicantId: applicant.id,
        vacancyId: vacancy.id,
        referenceNumber: `APP-${applicant.id.substring(0, 6).toUpperCase()}`,
      },
    };
  }

  @Get('internship-applications/me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  async getMyInternshipApplications(@Req() req: any) {
    const email = req.user?.email;
    if (!email) {
      throw new NotFoundException('User not authenticated');
    }
    
    const user = await this.db.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        vacancyApplications: {
          include: {
            vacancy: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const applications = user.vacancyApplications
      .filter(app => app.vacancy && app.vacancy.type?.toLowerCase() === 'internship')
      .map(app => ({
        id: app.id,
        internshipId: app.vacancyId,
        internshipTitle: app.vacancy.title,
        status: app.status,
        submittedAt: app.appliedAt,
        referenceNumber: `APP-${app.id.substring(0, 6).toUpperCase()}`,
      }));

    return {
      success: true,
      message: 'Internship applications retrieved successfully',
      data: applications,
    };
  }
}
