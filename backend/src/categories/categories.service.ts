import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateCategoryDto, QueryCategoriesDto, ReorderCategoriesDto, UpdateCategoryDto } from './dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(query: QueryCategoriesDto) {
    const where: any = {};
    if (query.type) where.type = query.type;
    if (query.parentId) where.parentId = query.parentId;
    if (query.isActive !== undefined) where.isActive = query.isActive;
    if (query.search) where.OR = [{ name: { contains: query.search, mode: 'insensitive' } }, { slug: { contains: query.search, mode: 'insensitive' } }];
    const page = query.page ?? 1;
    const limit = query.limit ?? 100;
    const [data, total] = await Promise.all([
      this.db.category.findMany({ where, include: { children: true }, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], skip: (page - 1) * limit, take: limit }),
      this.db.category.count({ where }),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async create(dto: CreateCategoryDto) {
    const slug = dto.slug || this.slugify(dto.name);
    const existing = await this.db.category.findUnique({ where: { slug } });
    if (existing) throw new ConflictException('A category with this slug already exists');
    return this.db.category.create({ data: { ...dto, slug, tags: dto.tags ?? [], isActive: dto.isActive ?? true, sortOrder: dto.sortOrder ?? 0 } });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.ensure(id);
    if (dto.slug) {
      const existing = await this.db.category.findUnique({ where: { slug: dto.slug } });
      if (existing && existing.id !== id) throw new ConflictException('A category with this slug already exists');
    }
    return this.db.category.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.ensure(id);
    const [products, services, jobs, tenders] = await Promise.all([
      this.db.product.count({ where: { categoryId: id } }), this.db.serviceOffering.count({ where: { categoryId: id } }),
      this.db.job.count({ where: { categoryId: id } }), this.db.tender.count({ where: { categoryId: id } }),
    ]);
    if (products + services + jobs + tenders) throw new ConflictException('This category is in use and cannot be removed');
    await this.db.category.delete({ where: { id } });
  }

  async reorder(dto: ReorderCategoriesDto) {
    await this.db.$transaction(dto.items.map(item => this.db.category.update({ where: { id: item.id }, data: { sortOrder: item.sortOrder } })));
    return { success: true };
  }

  private async ensure(id: string) { if (!await this.db.category.findUnique({ where: { id } })) throw new NotFoundException('Category not found'); }
  private slugify(name: string) { return name.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-'); }
}
