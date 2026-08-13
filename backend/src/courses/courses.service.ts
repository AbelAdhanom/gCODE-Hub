import { Injectable, NotFoundException } from '@nestjs/common';
import { CoursesRepository } from './courses.repository';
import { CreateCourseDto } from './dto/create-course.dto';
import { PartialType } from '@nestjs/mapped-types';

@Injectable()
export class CoursesService {
  constructor(private readonly repo: CoursesRepository) {}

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

  create(dto: CreateCourseDto) {
    return this.repo.create(dto);
  }

  async update(id: string, dto: Partial<CreateCourseDto>) {
    await this.getById(id);
    return this.repo.update(id, dto);
  }

  async delete(id: string) {
    await this.getById(id);
    return this.repo.delete(id);
  }
}
