import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class ContentRepository {
  constructor(private readonly db: DatabaseService) {}

  private slug(title: string) {
    return `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90)}-${Date.now()}`;
  }

  findPublishedEvents() {
    return this.db.event.findMany({ where: { isPublished: true }, orderBy: { startsAt: 'asc' }, include: { branch: true } });
  }

  findPublishedNews() {
    return this.db.news.findMany({ where: { isPublished: true }, orderBy: { publishedAt: 'desc' } });
  }

  findPublishedEvent(id: string) { return this.db.event.findFirst({ where: { id, isPublished: true }, include: { branch: true, _count: { select: { rsvps: true } } } }); }
  findPublishedNewsArticle(id: string) { return this.db.news.findFirst({ where: { id, isPublished: true } }); }

  findEvent(id: string) { return this.db.event.findUnique({ where: { id }, include: { branch: true, _count: { select: { rsvps: true } } } }); }
  findNews(id: string) { return this.db.news.findUnique({ where: { id } }); }
  findAllEvents() { return this.db.event.findMany({ orderBy: { startsAt: 'desc' }, include: { branch: true, _count: { select: { rsvps: true } } } }); }
  findAllNews() { return this.db.news.findMany({ orderBy: { createdAt: 'desc' } }); }

  createEvent(data: any) { return this.db.event.create({ data: { ...data, slug: this.slug(data.title), startsAt: new Date(data.startsAt), endsAt: data.endsAt ? new Date(data.endsAt) : undefined } }); }
  updateEvent(id: string, data: any) { return this.db.event.update({ where: { id }, data: { ...data, startsAt: data.startsAt ? new Date(data.startsAt) : undefined, endsAt: data.endsAt ? new Date(data.endsAt) : undefined } }); }
  deleteEvent(id: string) { return this.db.event.delete({ where: { id } }); }
  createNews(data: any) { return this.db.news.create({ data: { ...data, slug: this.slug(data.title), publishedAt: data.isPublished ? new Date() : undefined } }); }
  updateNews(id: string, data: any) {
    const publication = data.isPublished === undefined ? {} : { publishedAt: data.isPublished ? new Date() : null };
    return this.db.news.update({ where: { id }, data: { ...data, ...publication } });
  }
  deleteNews(id: string) { return this.db.news.delete({ where: { id } }); }
}