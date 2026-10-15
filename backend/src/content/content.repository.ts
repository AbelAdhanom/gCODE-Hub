import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class ContentRepository {
  constructor(private readonly db: DatabaseService) {}

  private slug(title: string) {
    return `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90)}-${Date.now()}`;
  }

  private async autoCloseExpiredEvents(): Promise<void> {
    try {
      const now = new Date();
      await this.db.event.updateMany({
        where: {
          status: 'upcoming',
          OR: [
            { endsAt: { lt: now } },
            { endsAt: null, startsAt: { lt: now } },
          ],
        },
        data: {
          status: 'completed',
        },
      });
    } catch (e) {
      // Best-effort auto-close
    }
  }

  async findPublishedEvents() {
    await this.autoCloseExpiredEvents();
    return this.db.event.findMany({ where: { isPublished: true }, orderBy: { startsAt: 'asc' }, include: { branch: true, _count: { select: { registrations: true, rsvps: true } } } });
  }

  findPublishedNews() {
    return this.db.news.findMany({ where: { isPublished: true }, orderBy: { publishedAt: 'desc' } });
  }

  async findPublishedEvent(idOrSlug: string) {
    await this.autoCloseExpiredEvents();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
    return this.db.event.findFirst({
      where: isUuid ? { id: idOrSlug, isPublished: true } : { slug: idOrSlug, isPublished: true },
      include: { branch: true, _count: { select: { registrations: true, rsvps: true } } }
    });
  }
  findPublishedNewsArticle(id: string) { return this.db.news.findFirst({ where: { id, isPublished: true } }); }

  async findEvent(idOrSlug: string) {
    await this.autoCloseExpiredEvents();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
    return this.db.event.findFirst({
      where: isUuid ? { id: idOrSlug } : { slug: idOrSlug },
      include: { branch: true, _count: { select: { registrations: true, rsvps: true } } }
    });
  }
  findNews(id: string) { return this.db.news.findUnique({ where: { id } }); }
  async findAllEvents() {
    await this.autoCloseExpiredEvents();
    return this.db.event.findMany({ orderBy: { startsAt: 'desc' }, include: { branch: true, _count: { select: { registrations: true, rsvps: true } } } });
  }
  findAllNews() { return this.db.news.findMany({ orderBy: { createdAt: 'desc' } }); }

  createEvent(data: any) { return this.db.event.create({ data: { ...data, slug: this.slug(data.title), startsAt: new Date(data.startsAt), endsAt: data.endsAt ? new Date(data.endsAt) : undefined } }); }
  updateEvent(id: string, data: any) { return this.db.event.update({ where: { id }, data: { ...data, startsAt: data.startsAt ? new Date(data.startsAt) : undefined, endsAt: data.endsAt ? new Date(data.endsAt) : undefined } }); }
  deleteEvent(id: string) { return this.db.event.delete({ where: { id } }); }
  createNews(data: any) {
    const publishedAt = data.publishedAt ? new Date(data.publishedAt) : (data.isPublished ? new Date() : undefined);
    return this.db.news.create({ data: { ...data, slug: this.slug(data.title), publishedAt } });
  }
  updateNews(id: string, data: any) {
    let publication = {};
    if (data.isPublished !== undefined) {
      if (data.isPublished && !data.publishedAt) {
        publication = { publishedAt: new Date() };
      } else if (!data.isPublished) {
        publication = { publishedAt: null };
      } else if (data.publishedAt) {
        publication = { publishedAt: new Date(data.publishedAt) };
      }
    } else if (data.publishedAt) {
      publication = { publishedAt: new Date(data.publishedAt) };
    }
    return this.db.news.update({ where: { id }, data: { ...data, ...publication } });
  }
  deleteNews(id: string) { return this.db.news.delete({ where: { id } }); }
  
  findEventRsvp(eventId: string, userId: string) {
    return this.db.eventRsvp.findUnique({ where: { eventId_userId: { eventId, userId } } });
  }
  
  findEventRsvps(eventId: string) {
    return this.db.eventRsvp.findMany({ 
      where: { eventId },
      include: { user: { include: { profile: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }
  
  createEventRsvp(eventId: string, userId: string) {
    return this.db.eventRsvp.create({ data: { eventId, userId } });
  }
  
  deleteEventRsvp(eventId: string, userId: string) {
    return this.db.eventRsvp.delete({ where: { eventId_userId: { eventId, userId } } });
  }
  
  findUserEventRsvps(userId: string) {
    return this.db.eventRsvp.findMany({
      where: { userId },
      include: { event: { include: { branch: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  createEventRegistration(eventId: string, data: any) {
    return this.db.eventRegistration.create({
      data: {
        eventId,
        name: data.name,
        email: data.email,
        phone: data.phone,
        message: data.message
      }
    });
  }

  findEventRegistrations(eventId: string) {
    return this.db.eventRegistration.findMany({
      where: { eventId },
      orderBy: { createdAt: 'desc' }
    });
  }

  countEventRegistrations(eventId: string) {
    return this.db.eventRegistration.count({ where: { eventId } });
  }
}