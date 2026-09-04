import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { ProductsRepository } from './products.repository';
import { CreateProductDto, UpdateProductDto, QueryProductsDto, ApiResponse, PaginatedProducts, LeadStatus } from './dto';
import { Product } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(private repository: ProductsRepository) {}

  async create(dto: CreateProductDto, actorId: string): Promise<Product> {
    // Generate slug if not provided
    if (!dto.slug) {
      dto.slug = this.generateSlug(dto.name);
    }

    try {
      return await this.repository.create(dto);
    } catch (error: any) {
      if (error.code === 'P2002' && error.meta?.target?.includes('slug')) {
        throw new ConflictException('A product with this slug already exists');
      }
      throw error;
    }
  }

  async findAll(query: QueryProductsDto): Promise<PaginatedProducts> {
    return this.repository.findAll(query);
  }

  async findPublished(query: QueryProductsDto): Promise<PaginatedProducts> {
    return this.repository.findPublished(query);
  }

  async findById(id: string): Promise<Product> {
    const product = await this.repository.findById(id);
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async findBySlug(slug: string): Promise<Product> {
    const product = await this.repository.findBySlug(slug);
    if (!product) {
      throw new NotFoundException(`Product with slug ${slug} not found`);
    }
    return product;
  }

  async update(id: string, dto: UpdateProductDto, actorId: string): Promise<Product> {
    // Verify product exists
    await this.findById(id);

    // If slug is provided, ensure it's unique
    if (dto.slug) {
      const existing = await this.repository.findBySlug(dto.slug);
      if (existing && existing.id !== id) {
        throw new ConflictException('A product with this slug already exists');
      }
    }

    return this.repository.update(id, dto);
  }

  async archive(id: string, actorId: string): Promise<Product> {
    await this.findById(id);
    return this.repository.archive(id);
  }
  async setPublished(id: string, isPublished: boolean): Promise<Product> { await this.findById(id); return this.repository.setPublished(id, isPublished); }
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

  // Software Inquiry methods
  async createSoftwareInquiry(userId: string, dto: any) {
    return this.repository.createSoftwareInquiry(userId, dto);
  }

  async findAllSoftwareInquiries(query: any = {}) {
    return this.repository.findAllSoftwareInquiries(query);
  }

  async findSoftwareInquiryById(id: string) {
    const inquiry = await this.repository.findSoftwareInquiryById(id);
    if (!inquiry) {
      throw new NotFoundException(`Software inquiry with ID ${id} not found`);
    }
    return inquiry;
  }

  async updateSoftwareInquiryStatus(id: string, status: any) {
    await this.findSoftwareInquiryById(id);
    return this.repository.updateSoftwareInquiryStatus(id, status);
  }

  async deleteSoftwareInquiry(id: string) {
    await this.findSoftwareInquiryById(id);
    return this.repository.deleteSoftwareInquiry(id);
  }
}
