import { Body, Controller, Delete, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { ContentService } from './content.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RegisterEventDto } from './dto/register-event.dto';

@Controller('v1/public')
export class PublicContentController {
  constructor(private readonly service: ContentService) {}

  @Get('events')
  getEvents() { return this.service.getPublishedEvents(); }

  @Get('events/:id')
  getEvent(@Param('id') id: string) { return this.service.getPublishedEvent(id); }

  @Post('events/:id/registrations')
  registerForEvent(@Param('id') id: string, @Body() dto: RegisterEventDto) {
    return this.service.createEventRegistration(id, dto);
  }

  @Post('events/:id/rsvp')
  @UseGuards(JwtAuthGuard)
  rsvpForEvent(@Param('id') id: string, @Request() req) {
    return this.service.createEventRsvp(id, req.user.userId);
  }

  @Delete('events/:id/rsvp')
  @UseGuards(JwtAuthGuard)
  cancelRsvp(@Param('id') id: string, @Request() req) {
    return this.service.cancelEventRsvp(id, req.user.userId);
  }

  @Get('my-events/rsvps')
  @UseGuards(JwtAuthGuard)
  getMyRsvps(@Request() req) {
    return this.service.getUserEventRsvps(req.user.userId);
  }

  @Get('news')
  getNews() { return this.service.getPublishedNews(); }

  @Get('news/:id')
  getNewsArticle(@Param('id') id: string) { return this.service.getPublishedNewsArticle(id); }
}
