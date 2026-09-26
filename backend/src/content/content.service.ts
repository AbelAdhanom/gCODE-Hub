import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ContentRepository } from './content.repository';
import { NotificationsService } from '../notifications/notifications.service';
import { EventStatus } from '@prisma/client';

@Injectable()
export class ContentService {
  constructor(
    private readonly repo: ContentRepository,
    private readonly notificationsService: NotificationsService
  ) {}

  getPublishedEvents() { return this.repo.findPublishedEvents(); }
  getPublishedNews() { return this.repo.findPublishedNews(); }
  getPublishedEvent(id: string) { return this.require(this.repo.findPublishedEvent(id), 'Event'); }
  getPublishedNewsArticle(id: string) { return this.require(this.repo.findPublishedNewsArticle(id), 'News article'); }
  getEvent(id: string) { return this.require(this.repo.findEvent(id), 'Event'); }
  getNews(id: string) { return this.require(this.repo.findNews(id), 'News article'); }
  getAllEvents() { return this.repo.findAllEvents(); }
  getAllNews() { return this.repo.findAllNews(); }
  async createEvent(dto: any) {
    const mappedDto = this.mapEventDto(dto);
    this.validateEventDates(mappedDto);
    const event = await this.repo.createEvent(mappedDto);
    
    try {
      // Create notification for new event
      await this.notificationsService.createBroadcastNotification(
        'event',
        `New Event: ${mappedDto.title}`,
        `A new event "${mappedDto.title}" has been added. Check it out!`,
        event.id
      );
    } catch (error) {
      console.error('Failed to create event notification:', error);
      // Don't fail the event creation if notification fails
    }
    
    return event;
  }
  
  async createNews(dto: any) {
    const mappedDto = this.mapNewsDto(dto);
    const news = await this.repo.createNews(mappedDto);
    
    try {
      // Create notification for new news
      await this.notificationsService.createBroadcastNotification(
        'news',
        `New Article: ${mappedDto.title}`,
        `A new article "${mappedDto.title}" has been published. Read it now!`,
        news.id
      );
    } catch (error) {
      console.error('Failed to create news notification:', error);
      // Don't fail the news creation if notification fails
    }
    
    return news;
  }
  async updateEvent(id: string, dto: any) {
    const mappedDto = this.mapEventDto(dto);
    this.validateEventDates(mappedDto);
    await this.getEvent(id);
    return this.repo.updateEvent(id, mappedDto);
  }
  async updateNews(id: string, dto: any) {
    const mappedDto = this.mapNewsDto(dto);
    await this.getNews(id);
    return this.repo.updateNews(id, mappedDto);
  }
  async deleteEvent(id: string) { await this.getEvent(id); return this.repo.deleteEvent(id); }
  async deleteNews(id: string) { await this.getNews(id); return this.repo.deleteNews(id); }
  
  async getEventRsvps(eventId: string) {
    await this.getEvent(eventId);
    return this.repo.findEventRsvps(eventId);
  }
  
  async createEventRsvp(eventId: string, userId: string) {
    await this.getPublishedEvent(eventId);
    const existingRsvp = await this.repo.findEventRsvp(eventId, userId);
    if (existingRsvp) {
      throw new BadRequestException('You have already RSVPed for this event');
    }
    return this.repo.createEventRsvp(eventId, userId);
  }
  
  async cancelEventRsvp(eventId: string, userId: string) {
    await this.getPublishedEvent(eventId);
    const existingRsvp = await this.repo.findEventRsvp(eventId, userId);
    if (!existingRsvp) {
      throw new BadRequestException('You have not RSVPed for this event');
    }
    return this.repo.deleteEventRsvp(eventId, userId);
  }
  
  async getUserEventRsvps(userId: string) {
    return this.repo.findUserEventRsvps(userId);
  }

  async createEventRegistration(eventId: string, dto: any) {
    const event = await this.getPublishedEvent(eventId);
    const count = await this.repo.countEventRegistrations(event.id);
    if (event.capacity && count >= event.capacity) {
      throw new BadRequestException('This event is already at full capacity.');
    }
    return this.repo.createEventRegistration(event.id, dto);
  }

  async getEventRegistrations(eventId: string) {
    await this.getEvent(eventId);
    return this.repo.findEventRegistrations(eventId);
  }

  private mapNewsDto(dto: any) {
    return {
      title: dto.title,
      excerpt: dto.summary || dto.excerpt,
      content: dto.content,
      coverImageUrl: dto.image || dto.coverImageUrl,
      authorName: dto.author || dto.authorName,
      isPublished: dto.status === 'published' || dto.isPublished,
      publishedAt: dto.publishedAt ? new Date(dto.publishedAt) : undefined,
    };
  }

  private mapEventDto(dto: any) {
    const isFree = dto.isFree === true || dto.pricingType === 'free' || dto.feeAmount === 0 || dto.fee === 'Free';
    const parsedFeeAmount = typeof dto.feeAmount === 'number' 
      ? dto.feeAmount 
      : (dto.feeAmount ? parseInt(dto.feeAmount, 10) : (dto.fee && dto.fee.toLowerCase().includes('etb') ? parseInt(dto.fee.replace(/\D/g, ''), 10) || 0 : 0));
    const feeAmount = isFree ? 0 : (isNaN(parsedFeeAmount) ? 0 : parsedFeeAmount);
    const fee = isFree ? 'Free' : (dto.fee && dto.fee.trim() ? dto.fee.trim() : (feeAmount > 0 ? `ETB ${feeAmount}` : 'Free'));

    return {
      title: dto.title,
      description: dto.description,
      location: dto.location,
      capacity: dto.capacity !== undefined && dto.capacity !== null && dto.capacity !== '' ? Number(dto.capacity) : null,
      fee: fee,
      feeAmount: feeAmount,
      status: this.mapEventStatus(dto.status),
      startsAt: dto.date || dto.startsAt || new Date().toISOString(),
      endsAt: dto.endDate || dto.endsAt,
      isPublished: dto.status === 'published' || dto.isPublished,
      imageUrl: dto.image || dto.imageUrl,
      category: dto.category || 'Event',
      branchId: dto.branchId ? Number(dto.branchId) : undefined,
    };
  }

  private mapEventStatus(status: string): EventStatus {
    const statusMap: Record<string, EventStatus> = {
      'draft': EventStatus.upcoming,
      'published': EventStatus.upcoming,
      'cancelled': EventStatus.cancelled,
      'upcoming': EventStatus.upcoming,
      'ongoing': EventStatus.ongoing,
      'completed': EventStatus.completed,
    };
    return statusMap[status] || EventStatus.upcoming;
  }

  private validateEventDates(dto: any) {
    if (dto.startsAt && dto.endsAt) {
      const start = new Date(dto.startsAt);
      const end = new Date(dto.endsAt);
      if (end <= start) {
        throw new BadRequestException('End date must be after start date');
      }
    }
  }

  private async require<T>(result: Promise<T | null>, label: string): Promise<T> {
    const value = await result;
    if (!value) throw new NotFoundException(`${label} not found.`);
    return value;
  }
}