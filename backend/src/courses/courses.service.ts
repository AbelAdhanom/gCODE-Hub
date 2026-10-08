import { Injectable, NotFoundException } from '@nestjs/common';
import { CoursesRepository } from './courses.repository';
import { CreateCourseDto } from './dto/create-course.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { PartialType } from '@nestjs/mapped-types';

@Injectable()
export class CoursesService {
  constructor(
    private readonly repo: CoursesRepository,
    private notificationsService: NotificationsService,
  ) {}

  getPublished(params: any) {
    return this.repo.findAllPublished(params);
  }

  async getBySlug(slug: string) {
    const course = await this.repo.findBySlug(slug);
    if (!course) throw new NotFoundException('Course not found.');
    return course;
  }

  getAll(params: any) {
    return this.repo.findAll(params);
  }

  async getById(id: string) {
    const course = await this.repo.findById(id);
    if (!course) throw new NotFoundException('Course not found.');
    return course;
  }

  async create(dto: CreateCourseDto) {
    const course = await this.repo.create(dto);
    // Trigger notification if published
    if (dto.isPublished) {
      await this.notificationsService.notifyNewCourse(course.id, course.title);
    }
    return course;
  }

  async update(id: string, dto: Partial<CreateCourseDto>) {
    const existing = await this.getById(id);
    const course = await this.repo.update(id, dto);
    // Trigger notification if status changed to published
    if (!existing.isPublished && dto.isPublished) {
      await this.notificationsService.notifyNewCourse(course.id, course.title);
    }
    return course;
  }

  async delete(id: string) {
    await this.getById(id);
    return this.repo.delete(id);
  }
}
