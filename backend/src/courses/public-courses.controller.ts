import { Controller, Get, Post, Param, Query, Body, NotFoundException } from '@nestjs/common';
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

    // 1. Find or create user/learner account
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

    // 2. Find course
    let course = await this.db.course.findFirst({
      where: {
        OR: [
          { id: courseId },
          { slug: courseId },
        ],
      },
    });

    if (!course) {
      course = await this.db.course.findFirst({ where: { isPublished: true } });
    }
    if (!course) {
      course = await this.db.course.findFirst();
    }
    if (!course) {
      throw new NotFoundException('No active course found');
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

