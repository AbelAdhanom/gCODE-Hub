import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, UseGuards,
} from '@nestjs/common';
import { ContentService } from './content.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { CreateEventDto } from './dto/create-event.dto';
import { CreateNewsDto } from './dto/create-news.dto';

@Controller('v1/admin/content')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminContentController {
  constructor(private readonly service: ContentService) {}

  @Get('events')
  getEvents() { return this.service.getAllEvents(); }

  @Get('events/:id')
  getEvent(@Param('id') id: string) { return this.service.getEvent(id); }

  @Get('events/:id/rsvps')
  getEventRsvps(@Param('id') id: string) { return this.service.getEventRsvps(id); }

  @Get('events/:id/registrations')
  getEventRegistrations(@Param('id') id: string) { return this.service.getEventRegistrations(id); }

  @Post('events')
  @HttpCode(HttpStatus.CREATED)
  createEvent(@Body() dto: any) { return this.service.createEvent(dto); }

  @Patch('events/:id')
  updateEvent(@Param('id') id: string, @Body() dto: any) { return this.service.updateEvent(id, dto); }

  @Delete('events/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteEvent(@Param('id') id: string) { return this.service.deleteEvent(id); }

  @Get('news')
  getNews() { return this.service.getAllNews(); }

  @Get('news/:id')
  getNewsArticle(@Param('id') id: string) { return this.service.getNews(id); }

  @Post('news')
  @HttpCode(HttpStatus.CREATED)
  createNews(@Body() dto: any) { return this.service.createNews(dto); }

  @Patch('news/:id')
  updateNews(@Param('id') id: string, @Body() dto: any) { return this.service.updateNews(id, dto); }

  @Delete('news/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteNews(@Param('id') id: string) { return this.service.deleteNews(id); }
}
