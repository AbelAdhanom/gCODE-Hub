import { Controller, Post, Get, Body, Param, HttpCode } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

@Controller('v1/admin/notifications')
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
}
