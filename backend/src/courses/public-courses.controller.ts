import { Controller, Get, Post, Param, Query, Body, NotFoundException, BadRequestException } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcrypt';

@Controller('v1/public/courses')
export class PublicCoursesController {
  constructor(
    private readonly service: CoursesService,
    private readonly db: DatabaseService,
  ) {}

  @Get()
  getAll(@Query() params: any) {
    return this.service.getPublished(params);
  }

  @Get(':slug')
  getOne(@Param('slug') slug: string) {
    return this.service.getBySlug(slug);
  }

  @Post(':id/enroll')
  async enrollInCourse(
    @Param('id') courseId: string,
    @Body() body: { firstName?: string; lastName?: string; email: string; phone?: string; employer?: string; paymentMethod?: string },
  ) {
    const { firstName, lastName, email, phone, employer, paymentMethod } = body;

    // 1. Find course
    const isUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(courseId);
    let course = await this.db.course.findFirst({
      where: isUuid
        ? { OR: [{ id: courseId }, { slug: courseId }] }
        : { slug: courseId },
    });

    if (!course) {
      throw new NotFoundException(`Course not found: ${courseId}`);
    }

    if (!course.isPublished || (course.isVisiblePublic === false)) {
      throw new BadRequestException('This course is not currently open for enrollment.');
    }

    const isCohortPassed = course.startDate ? new Date(course.startDate) < new Date() : false;
    if (isCohortPassed || (course as any).status === 'closed') {
      throw new BadRequestException('Enrollment for this course is closed as this cohort has already started or closed.');
    }

    // 2. Find or create user/learner account
    const emailLower = email ? email.toLowerCase().trim() : `learner_${Date.now()}@example.com`;
    let user = await this.db.user.findUnique({ where: { email: emailLower } });
    if (!user) {
      let role = await this.db.role.findFirst({ where: { name: 'learner' } });
      if (!role) role = await this.db.role.findFirst();

      const fullName = [firstName, lastName].filter(Boolean).join(' ') || emailLower.split('@')[0];
      const hashedPassword = await bcrypt.hash('Learner123!', 10);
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
            firstName: firstName || 'Learner',
            lastName: lastName || 'User',
            phone: phone || '',
            bio: `Employer: ${employer || 'N/A'} | Payment: ${paymentMethod || 'N/A'}`,
          },
        });
      } catch (e) {}
    }

    // 3. Create or update enrollment
    let enrollment = await this.db.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: user.id,
          courseId: course.id,
        },
      },
    });

    if (!enrollment) {
      enrollment = await this.db.enrollment.create({
        data: {
          userId: user.id,
          courseId: course.id,
          status: 'active',
        },
      });
    }

    return {
      success: true,
      message: 'Enrollment successful',
      data: {
        enrollmentId: enrollment.id,
        courseId: course.id,
        referenceNumber: `ENR-${enrollment.id.substring(0, 6).toUpperCase()}`,
      },
    };
  }
}

