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

  @Post('events')
  @HttpCode(HttpStatus.CREATED)
  createEvent(@Body() dto: CreateEventDto) { return this.service.createEvent(dto); }

  @Patch('events/:id')
  updateEvent(@Param('id') id: string, @Body() dto: Partial<CreateEventDto>) { return this.service.updateEvent(id, dto); }

  @Delete('events/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteEvent(@Param('id') id: string) { return this.service.deleteEvent(id); }

  @Get('news')
  getNews() { return this.service.getAllNews(); }

  @Post('news')
  @HttpCode(HttpStatus.CREATED)
  createNews(@Body() dto: CreateNewsDto) { return this.service.createNews(dto); }

  @Patch('news/:id')
  updateNews(@Param('id') id: string, @Body() dto: Partial<CreateNewsDto>) { return this.service.updateNews(id, dto); }

  @Delete('news/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteNews(@Param('id') id: string) { return this.service.deleteNews(id); }
}
