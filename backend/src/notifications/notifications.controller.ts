import { Controller, Post, Get, Body, Param, HttpCode, UseGuards, Query, Delete, Request, Patch } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { BulkNotificationDto } from './dto/bulk-notification.dto';

@Controller('v1/admin/notifications')
@UseGuards(JwtAuthGuard, AdminGuard)
export class NotificationsController {
  constructor(private service: NotificationsService) {}

  @Post('applicant/:applicantId/status')
  @HttpCode(200)
  async notifyStatusChange(
    @Param('applicantId') applicantId: string,
    @Body() body: { status: string; stage?: string },
  ): Promise<{ success: boolean; message: string }> {
    await this.service.notifyApplicantStatusChange(applicantId, body.status, body.stage);
    return {
      success: true,
      message: `Notification sent for status change to ${body.status}`,
    };
  }

  @Post('applicant/:applicantId/interview')
  @HttpCode(200)
  async notifyInterviewScheduled(
    @Param('applicantId') applicantId: string,
    @Body() body: { interviewDate: string; meetingLink?: string },
  ): Promise<{ success: boolean; message: string }> {
    const date = new Date(body.interviewDate);
    await this.service.notifyInterviewScheduled(applicantId, date, body.meetingLink);
    return {
      success: true,
      message: `Interview notification sent for ${date.toLocaleString()}`,
    };
  }

  @Get('templates')
  @HttpCode(200)
  async getTemplates(): Promise<{ success: boolean; message: string; data: any }> {
    const templates = await this.service.getBulkNotificationTemplates();
    return {
      success: true,
      message: 'Notification templates retrieved',
      data: templates,
    };
  }

  @Get()
  @HttpCode(200)
  async getAllNotifications(@Query('userId') userId?: string) {
    return this.service.getAllNotifications(userId);
  }

  @Get('count/unread')
  @HttpCode(200)
  async getUnreadCount() {
    const count = await this.service.getUnreadCount();
    return { count };
  }

  @Post()
  @HttpCode(201)
  async createNotification(@Body() dto: CreateNotificationDto) {
    return this.service.createAdminNotification(dto);
  }

  @Get(':id')
  @HttpCode(200)
  async getNotificationById(@Param('id') id: string) {
    return this.service.getNotificationById(id);
  }

  @Patch(':id')
  @HttpCode(200)
  async markAsRead(@Param('id') id: string) {
    return this.service.markAsReadAdmin(id);
  }

  @Delete(':id')
  @HttpCode(200)
  async deleteNotification(@Param('id') id: string) {
    return this.service.deleteNotification(id);
  }

  @Post('mark-all-read')
  @HttpCode(200)
  async markAllAsRead() {
    return this.service.markAllAsReadAdmin();
  }

  @Post('clear-all')
  @HttpCode(200)
  async clearAllNotifications() {
    return this.service.clearAllAdmin();
  }

  @Post('bulk')
  @HttpCode(201)
  async sendBulkNotification(@Body() dto: BulkNotificationDto) {
    await this.service.sendBulkNotification(
      dto.userIds,
      dto.title,
      dto.message,
      dto.channel,
    );
    return {
      success: true,
      message: `Bulk notification sent to ${dto.userIds.length} users`,
    };
  }

  @Post('welcome/:userId')
  @HttpCode(201)
  async sendWelcomeNotification(@Param('userId') userId: string) {
    await this.service.sendWelcomeNotification(userId);
    return {
      success: true,
      message: 'Welcome notification sent',
    };
  }
}
