import { Controller, Get, Param } from '@nestjs/common';
import { ContentService } from './content.service';

@Controller('v1')
export class PublicContentController {
  constructor(private readonly service: ContentService) {}

  @Get('events')
  getEvents() { return this.service.getPublishedEvents(); }

  @Get('events/:id')
  getEvent(@Param('id') id: string) { return this.service.getPublishedEvent(id); }

  @Get('news')
  getNews() { return this.service.getPublishedNews(); }

  @Get('news/:id')
  getNewsArticle(@Param('id') id: string) { return this.service.getPublishedNewsArticle(id); }
}
