import { Controller, Get, Patch, Param, Body, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('v1/public/notifications')
@UseGuards(JwtAuthGuard)
export class PublicNotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getUserNotifications(@Request() req) {
    return this.service.getUserNotifications(req.user.userId);
  }

  @Patch(':id/read')
  @HttpCode(HttpStatus.OK)
  async markAsRead(@Param('id') id: string, @Request() req) {
    return this.service.markNotificationAsRead(id, req.user.userId);
  }

  @Patch('read-all')
  @HttpCode(HttpStatus.OK)
  async markAllAsRead(@Request() req) {
    return this.service.markAllNotificationsAsRead(req.user.userId);
  }
}
