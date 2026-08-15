import { Injectable, NotFoundException } from '@nestjs/common';
import { TendersRepository } from './tenders.repository';
import { CreateTenderDto } from './dto/create-tender.dto';
import { UpdateTenderDto } from './dto/update-tender.dto';

@Injectable()
export class TendersService {
  constructor(private readonly repo: TendersRepository) {}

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

  create(dto: CreateTenderDto) {
    return this.repo.create(dto);
  }

  async update(id: string, dto: UpdateTenderDto) {
    await this.getById(id);
    return this.repo.update(id, dto);
  }

  async publish(id: string) {
    await this.getById(id);
    return this.repo.publish(id);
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
}
