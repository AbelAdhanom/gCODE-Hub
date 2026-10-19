import { Injectable, NotFoundException } from '@nestjs/common';
import { TendersRepository } from './tenders.repository';
import { CreateTenderDto } from './dto/create-tender.dto';
import { UpdateTenderDto } from './dto/update-tender.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { DatabaseService } from '../database/database.service';
import { CSVParser } from '../common/utils/csv-parser';
import { DuplicateChecker } from '../common/utils/duplicate-checker';
import { BadRequestException } from '@nestjs/common';

@Injectable()
export class TendersService {
  constructor(
    private readonly repo: TendersRepository,
    private notificationsService: NotificationsService,
    private db: DatabaseService,
  ) {}

  getPublished(params: any) {
    return this.repo.findAllPublished(params);
  }

  async getBySlug(slug: string) {
    const tender = await this.repo.findBySlug(slug);
    if (!tender) throw new NotFoundException('Tender not found.');
    return tender;
  }

  getAll(params: any) {
    return this.repo.findAll(params);
  }

  async getById(id: string) {
    const tender = await this.repo.findById(id);
    if (!tender) throw new NotFoundException('Tender not found.');
    return tender;
  }

  async create(dto: CreateTenderDto) {
    const tender = await this.repo.create(dto);
    // Trigger notification if published
    if (dto.status === 'published') {
      await this.notificationsService.notifyNewTender(tender.id, tender.title);
    }
    return tender;
  }

  async update(id: string, dto: UpdateTenderDto) {
    const existing = await this.getById(id);
    const tender = await this.repo.update(id, dto);
    // Trigger notification if status changed to published
    if (existing.status !== 'published' && dto.status === 'published') {
      await this.notificationsService.notifyNewTender(tender.id, tender.title);
    }
    return tender;
  }

  async publish(id: string) {
    const existing = await this.getById(id);
    const tender = await this.repo.publish(id);
    // Trigger notification
    if (existing.status !== 'published') {
      await this.notificationsService.notifyNewTender(tender.id, tender.title);
    }
    return tender;
  }

  async close(id: string) {
    await this.getById(id);
    return this.repo.close(id);
  }

  async award(id: string, data: { userId?: string; winnerName?: string; awardedAt?: string }) {
    await this.getById(id);
    return this.repo.award(id, data);
  }

  async delete(id: string) {
    await this.getById(id);
    return this.repo.delete(id);
  }

  async deleteMany(ids: string[]) {
    return this.repo.deleteMany(ids);
  }

  async bulkImport(file: any): Promise<any> {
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
    DuplicateChecker.checkBatchDuplicates(data, ['title'], false);

    // Validate each row and check for existing duplicates
    const requiredFields = ['title', 'category', 'description'];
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

      // Check for duplicates in database by title (case-insensitive)
      const existing = await this.db.tender.findFirst({
        where: {
          title: {
            equals: row.title?.trim(),
          },
        },
      });

      if (existing) {
        throw new BadRequestException(
          `Row ${rowIndex}: Duplicate found. A tender with title "${row.title}" already exists.`,
        );
      }

      // Generate unique slug
      const slug = this.generateSlug(row.title?.trim()) + '-' + Date.now();

      // Build record
      records.push({
        title: row.title?.trim(),
        titleAm: row.title_am?.trim() || null,
        slug,
        description: row.description?.trim() || null,
        descriptionAm: row.description_am?.trim() || null,
        rfpUrl: row.rfp_url?.trim() || null,
        requiredDocuments: [],
        legalDocuments: [],
        estimatedBudget: row.estimated_budget ? parseFloat(row.estimated_budget) : null,
        currency: row.currency?.trim() || 'ETB',
        referenceNumber: null,
        categoryId: null,
        status: 'draft',
        deadline: row.deadline ? new Date(row.deadline) : null,
      });
    }

    // Bulk insert in transaction
    const created = await this.db.$transaction(async (tx) => {
      const result = await tx.tender.createMany({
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

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }
}