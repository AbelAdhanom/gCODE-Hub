import { Injectable, NotFoundException } from '@nestjs/common';
import { TendersRepository } from './tenders.repository';
import { CreateTenderDto } from './dto/create-tender.dto';
import { UpdateTenderDto } from './dto/update-tender.dto';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class TendersService {
  constructor(
    private readonly repo: TendersRepository,
    private notificationsService: NotificationsService,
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
    await this.getById(id);
    const tender = await this.repo.update(id, dto);
    // Trigger notification if status changed to published
    if (dto.status === 'published') {
      await this.notificationsService.notifyNewTender(tender.id, tender.title);
    }
    return tender;
  }

  async publish(id: string) {
    await this.getById(id);
    const tender = await this.repo.publish(id);
    // Trigger notification
    await this.notificationsService.notifyNewTender(tender.id, tender.title);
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
}
