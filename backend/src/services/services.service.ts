import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { ServiceOfferingsRepository } from './services.repository';
import { CreateServiceOfferingDto, UpdateServiceOfferingDto, QueryServiceOfferingsDto, ApiResponse, PaginatedServiceOfferings } from './dto';
import { ServiceOffering } from '@prisma/client';

@Injectable()
export class ServiceOfferingsService {
  constructor(private repository: ServiceOfferingsRepository) {}

  async create(dto: CreateServiceOfferingDto, actorId: string): Promise<ServiceOffering> {
    // Generate slug if not provided
    if (!dto.slug) {
      dto.slug = this.generateSlug(dto.name);
    }

    try {
      return await this.repository.create(dto);
    } catch (error: any) {
      if (error.code === 'P2002' && error.meta?.target?.includes('slug')) {
        throw new ConflictException('A service offering with this slug already exists');
      }
      throw error;
    }
  }

  async findAll(query: QueryServiceOfferingsDto): Promise<PaginatedServiceOfferings> {
    return this.repository.findAll(query);
  }

  async findPublished(query: QueryServiceOfferingsDto): Promise<PaginatedServiceOfferings> {
    return this.repository.findPublished(query);
  }

  async findById(id: string): Promise<ServiceOffering> {
    const service = await this.repository.findById(id);
    if (!service) {
      throw new NotFoundException(`Service offering with ID ${id} not found`);
    }
    return service;
  }

  async findBySlug(slug: string): Promise<ServiceOffering> {
    const service = await this.repository.findBySlug(slug);
    if (!service) {
      throw new NotFoundException(`Service offering with slug ${slug} not found`);
    }
    return service;
  }

  async update(id: string, dto: UpdateServiceOfferingDto, actorId: string): Promise<ServiceOffering> {
    // Verify service exists
    await this.findById(id);

    // If slug is provided, ensure it's unique
    if (dto.slug) {
      const existing = await this.repository.findBySlug(dto.slug);
      if (existing && existing.id !== id) {
        throw new ConflictException('A service offering with this slug already exists');
      }
    }

    return this.repository.update(id, dto);
  }

  async archive(id: string, actorId: string): Promise<ServiceOffering> {
    await this.findById(id);
    return this.repository.archive(id);
  }
  async setPublished(id: string, isPublished: boolean): Promise<ServiceOffering> { await this.findById(id); return this.repository.setPublished(id, isPublished); }
  async reorder(items: Array<{ id: string; sortOrder: number }>) { return this.repository.reorder(items); }

  async delete(id: string, actorId: string): Promise<void> {
    await this.findById(id);
    return this.repository.delete(id);
  }

  async getAvailableTags(): Promise<string[]> {
    return this.repository.getAvailableTags();
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }
}
