import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { EmailService } from './email.service';

@Injectable()
export class NotificationsService {
  constructor(
    private db: DatabaseService,
    private emailService: EmailService,
  ) {}

  async notifyApplicantStatusChange(
    applicantId: string,
    newStatus: string,
    newStage?: string,
  ): Promise<void> {
    // Fetch applicant with user and vacancy details
    const applicant = await this.db.vacancyApplicant.findUniqueOrThrow({
      where: { id: applicantId },
      include: {
        user: {
          select: {
            email: true,
            fullName: true,
          },
        },
        vacancy: {
          select: {
            title: true,
          },
        },
      },
    });

    // Send email notification
    await this.emailService.sendApplicantStatusNotification(
      applicant.user.email,
      applicant.user.fullName || 'Applicant',
      applicant.vacancy.title,
      newStatus,
      newStage || applicant.pipelineStage,
    );

    // Log notification in database
    await this.createNotificationLog(
      applicant.userId,
      'application_status_update',
      `Your application status for ${applicant.vacancy.title} has been updated to ${newStatus}`,
      applicantId,
    );
  }

  async notifyInterviewScheduled(
    applicantId: string,
    interviewDate: Date,
    meetingLink?: string,
  ): Promise<void> {
    // Fetch applicant with user and vacancy details
    const applicant = await this.db.vacancyApplicant.findUniqueOrThrow({
      where: { id: applicantId },
      include: {
        user: {
          select: {
            email: true,
            fullName: true,
          },
        },
        vacancy: {
          select: {
            title: true,
          },
        },
      },
    });

    // Send email notification
    await this.emailService.sendInterviewScheduledNotification(
      applicant.user.email,
      applicant.user.fullName || 'Applicant',
      applicant.vacancy.title,
      interviewDate,
      meetingLink,
    );

    // Log notification in database
    await this.createNotificationLog(
      applicant.userId,
      'interview_scheduled',
      `Interview scheduled for ${applicant.vacancy.title} on ${interviewDate.toLocaleString()}`,
      applicantId,
    );
  }

  async getBulkNotificationTemplates(): Promise<any> {
    return {
      shortlist: {
        subject: 'Congratulations! You have been shortlisted',
        preview: 'Your application has progressed to the next stage',
      },
      reject: {
        subject: 'Application Status Update',
        preview: 'Thank you for your interest in our organization',
      },
      interview: {
        subject: 'Interview Scheduled',
        preview: 'Please confirm your availability for the interview',
      },
      offer: {
        subject: 'Job Offer',
        preview: 'We are pleased to extend an offer for the position',
      },
      hire: {
        subject: 'Welcome to the Team',
        preview: 'We are excited to have you on board',
      },
    };
  }

  // ─────────────────────────────────────────────────────────────────
  // PRIVATE HELPERS
  // ─────────────────────────────────────────────────────────────────

  private async createNotificationLog(
    userId: string,
    type: string,
    message: string,
    relatedApplicantId: string,
  ): Promise<void> {
    await this.db.notification.create({
      data: {
        userId,
        title: type.toUpperCase(),
        body: message,
        channel: 'in_app',
        status: 'unread',
      },
    });

    // Also log in audit logs for compliance
    console.log(`📝 Notification logged: ${type} for applicant ${relatedApplicantId}`);
  }
}
