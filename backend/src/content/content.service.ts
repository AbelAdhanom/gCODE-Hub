import { Injectable, NotFoundException } from '@nestjs/common';
import { ContentRepository } from './content.repository';

@Injectable()
export class ContentService {
  constructor(private readonly repo: ContentRepository) {}

  getPublishedEvents() { return this.repo.findPublishedEvents(); }
  getPublishedNews() { return this.repo.findPublishedNews(); }
  getPublishedEvent(id: string) { return this.require(this.repo.findPublishedEvent(id), 'Event'); }
  getPublishedNewsArticle(id: string) { return this.require(this.repo.findPublishedNewsArticle(id), 'News article'); }
  getEvent(id: string) { return this.require(this.repo.findEvent(id), 'Event'); }
  getNews(id: string) { return this.require(this.repo.findNews(id), 'News article'); }
  getAllEvents() { return this.repo.findAllEvents(); }
  getAllNews() { return this.repo.findAllNews(); }
  createEvent(dto: any) { return this.repo.createEvent(dto); }
  createNews(dto: any) { return this.repo.createNews(dto); }
  async updateEvent(id: string, dto: any) { await this.getEvent(id); return this.repo.updateEvent(id, dto); }
  async updateNews(id: string, dto: any) { await this.getNews(id); return this.repo.updateNews(id, dto); }
  async deleteEvent(id: string) { await this.getEvent(id); return this.repo.deleteEvent(id); }
  async deleteNews(id: string) { await this.getNews(id); return this.repo.deleteNews(id); }

  private async require<T>(result: Promise<T | null>, label: string): Promise<T> {
    const value = await result;
    if (!value) throw new NotFoundException(`${label} not found.`);
    return value;
  }
}