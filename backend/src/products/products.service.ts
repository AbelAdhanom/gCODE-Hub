import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import type { Multer } from 'multer';
import { ProductsRepository } from './products.repository';
import { CreateProductDto, UpdateProductDto, QueryProductsDto, ApiResponse, PaginatedProducts, LeadStatus } from './dto';
import { NotificationsService } from '../notifications/notifications.service';
import { DatabaseService } from '../database/database.service';
import { CSVParser } from '../common/utils/csv-parser';
import { DuplicateChecker } from '../common/utils/duplicate-checker';
import { Product } from '@prisma/client';
import { BadRequestException } from '@nestjs/common';

@Injectable()
export class ProductsService {
  constructor(
    private repository: ProductsRepository,
    private notificationsService: NotificationsService,
    private db: DatabaseService,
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
    DuplicateChecker.checkBatchDuplicates(data, ['name'], false);

    // Validate each row and check for existing duplicates
    const requiredFields = ['name', 'category', 'description'];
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

      // Check for duplicates in database by name (case-insensitive)
      const existing = await this.db.product.findFirst({
        where: {
          name: {
            equals: row.name?.trim(),
            mode: 'insensitive',
          },
        },
      });

      if (existing) {
        throw new BadRequestException(
          `Row ${rowIndex}: Duplicate found. A product with name "${row.name}" already exists.`,
        );
      }

      // Generate unique slug
      const slug = this.generateSlug(row.name?.trim()) + '-' + Date.now();

      // Build record
      records.push({
        name: row.name?.trim(),
        nameAm: row.name_am?.trim() || null,
        slug,
        description: row.description?.trim() || null,
        descriptionAm: row.description_am?.trim() || null,
        price: row.price ? parseFloat(row.price) : null,
        currency: row.currency?.trim() || 'ETB',
        duration: row.duration?.trim() || null,
        categoryId: null,
        tags: [],
        isPublished: false,
        isArchived: false,
        sortOrder: 0,
      });
    }

    // Bulk insert in transaction
    const created = await this.db.$transaction(async (tx) => {
      const result = await tx.product.createMany({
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
