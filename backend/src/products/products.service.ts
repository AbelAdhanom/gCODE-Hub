import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { ProductsRepository } from './products.repository';
import { CreateProductDto, UpdateProductDto, QueryProductsDto, ApiResponse, PaginatedProducts, LeadStatus } from './dto';
import { NotificationsService } from '../notifications/notifications.service';
import { Product } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(
    private repository: ProductsRepository,
    private notificationsService: NotificationsService,
  ) {}

  async create(dto: CreateProductDto, actorId: string): Promise<Product> {
    // Generate slug if not provided
    if (!dto.slug) {
      dto.slug = this.generateSlug(dto.name);
    }

    try {
      const product = await this.repository.create(dto);
      // Trigger notification if published
      if (dto.isPublished) {
        await this.notificationsService.notifyNewProduct(product.id, product.name);
      }
      return product;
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
    const existing = await this.findById(id);

    // If slug is provided, ensure it's unique
    if (dto.slug) {
      const existingSlug = await this.repository.findBySlug(dto.slug);
      if (existingSlug && existingSlug.id !== id) {
        throw new ConflictException('A product with this slug already exists');
      }
    }

    const product = await this.repository.update(id, dto);
    // Trigger notification if status changed to published
    if (!existing.isPublished && dto.isPublished) {
      await this.notificationsService.notifyNewProduct(product.id, product.name);
    }
    return product;
  }

  async archive(id: string, actorId: string): Promise<Product> {
    await this.findById(id);
    return this.repository.archive(id);
  }
  async setPublished(id: string, isPublished: boolean): Promise<Product> {
    const existing = await this.findById(id);
    const product = await this.repository.setPublished(id, isPublished);
    // Trigger notification if being published
    if (!existing.isPublished && isPublished) {
      await this.notificationsService.notifyNewProduct(product.id, product.name);
    }
    return product;
  }
  async reorder(items: Array<{ id: string; sortOrder: number }>) {
    return this.repository.reorder(items);
  }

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
