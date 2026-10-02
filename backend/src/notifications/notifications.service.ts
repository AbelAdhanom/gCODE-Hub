import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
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
      'vacancy',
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
      'vacancy',
      `Interview scheduled for ${applicant.vacancy.title} on ${interviewDate.toLocaleString()}`,
      applicantId,
    );
  }

  async sendBulkNotification(
    userIds: string[],
    title: string,
    message: string,
    channel: 'in_app' | 'email' | 'sms' = 'in_app',
  ): Promise<void> {
    if (!userIds || userIds.length === 0) {
      throw new Error('User IDs array cannot be empty');
    }

    if (!title || title.trim().length < 3) {
      throw new Error('Title must be at least 3 characters long');
    }

    if (!message || message.trim().length < 5) {
      throw new Error('Message must be at least 5 characters long');
    }
    const notifications = userIds.map(userId => ({
      userId,
      title,
      body: message,
      type: 'system',
      channel,
      status: 'unread' as const,
    }));

    await this.db.notification.createMany({
      data: notifications,
    });

    // If email channel, send emails
    if (channel === 'email') {
      const users = await this.db.user.findMany({
        where: { id: { in: userIds } },
        select: { email: true, fullName: true },
      });

      for (const user of users) {
        await this.emailService.sendGenericNotification(
          user.email,
          user.fullName || 'User',
          title,
          message,
        );
      }
    }
  }

  async sendSystemNotification(
    userId: string,
    type: string,
    title: string,
    message: string,
  ): Promise<void> {
      await this.createNotificationLog(
        userId,
        'system',
        message,
        '',
      );
  }

  async sendWelcomeNotification(userId: string): Promise<void> {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      select: { fullName: true, email: true },
    });

    if (user) {
      await this.createNotificationLog(
        userId,
        'welcome',
        `Welcome to gCODE Hub, ${user.fullName || 'User'}! We're excited to have you on board.`,
        '',
      );

      // Send welcome email
      await this.emailService.sendGenericNotification(
        user.email,
        user.fullName || 'User',
        'Welcome to gCODE Hub',
        'Thank you for joining gCODE Hub. Your account has been successfully created.',
      );
    }
  }

  async getUserNotifications(userId: string) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId);
    if (!isUuid) return [];
    return this.db.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async markNotificationAsRead(notificationId: string, userId: string) {
    const notification = await this.db.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (notification.userId !== userId) {
      throw new ForbiddenException('You do not have permission to access this notification');
    }

    return this.db.notification.update({
      where: { id: notificationId },
      data: { status: 'read' },
    });
  }

  async markAsReadAdmin(notificationId: string) {
    const notification = await this.db.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    return this.db.notification.update({
      where: { id: notificationId },
      data: { status: 'read' },
    });
  }

  async markAllNotificationsAsRead(userId: string) {
    return this.db.notification.updateMany({
      where: { userId, status: 'unread' },
      data: { status: 'read' },
    });
  }

  async markAllAsReadAdmin() {
    return this.db.notification.updateMany({
      where: { status: 'unread' },
      data: { status: 'read' },
    });
  }

  async getUnreadCount(userId?: string) {
    if (userId) {
      return this.db.notification.count({
        where: { userId, status: 'unread' },
      });
    }
    return this.db.notification.count({
      where: { status: 'unread' },
    });
  }

  async clearAllNotifications(userId: string) {
    return this.db.notification.deleteMany({
      where: { userId },
    });
  }

  async clearAllAdmin() {
    return this.db.notification.deleteMany({});
  }

  async createNotification(userId: string, dto: any) {
    return this.db.notification.create({
      data: {
        userId,
        title: dto.title,
        body: dto.body,
        type: dto.type || 'system',
        relatedEntityId: dto.relatedEntityId,
        channel: dto.channel || 'in_app',
        status: dto.status || 'unread',
      },
    });
  }

  async getAllNotifications(userId?: string) {
    if (userId) {
      return this.db.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });
    }
    return this.db.notification.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { fullName: true, email: true } } },
    });
  }

  async createAdminNotification(dto: any) {
    if (!dto.userId) {
      throw new Error('User ID is required for creating notifications');
    }

    if (!dto.title || dto.title.trim().length < 3) {
      throw new Error('Title must be at least 3 characters long');
    }

    if (!dto.body || dto.body.trim().length < 5) {
      throw new Error('Message must be at least 5 characters long');
    }

    return this.db.notification.create({
      data: {
        userId: dto.userId,
        title: dto.title,
        body: dto.body,
        type: dto.type || 'system',
        relatedEntityId: dto.relatedEntityId,
        channel: dto.channel || 'in_app',
        status: dto.status || 'unread',
      },
    });
  }

  async getNotificationById(id: string) {
    const notification = await this.db.notification.findUnique({
      where: { id },
      include: { user: { select: { fullName: true, email: true } } },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    return notification;
  }

  async deleteNotification(id: string) {
    await this.getNotificationById(id);
    return this.db.notification.delete({
      where: { id },
    });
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
  // NEW ITEM TRACKING
  // ─────────────────────────────────────────────────────────────────

  async notifyNewVacancy(vacancyId: string, title: string): Promise<void> {
    await this.createBroadcastNotification(
      'vacancy',
      `New Job Vacancy: ${title}`,
      `A new job vacancy "${title}" has been posted. Check it out!`,
      vacancyId,
    );
  }

  async notifyNewInternship(internshipId: string, title: string): Promise<void> {
    await this.createBroadcastNotification(
      'internship',
      `New Internship: ${title}`,
      `A new internship opportunity "${title}" is now available!`,
      internshipId,
    );
  }

  async notifyNewTender(tenderId: string, title: string): Promise<void> {
    await this.createBroadcastNotification(
      'tender',
      `New Tender: ${title}`,
      `A new tender "${title}" has been published. Review the details!`,
      tenderId,
    );
  }

  async notifyNewNews(newsId: string, title: string): Promise<void> {
    await this.createBroadcastNotification(
      'news',
      `New Article: ${title}`,
      `A new article "${title}" has been published. Read it now!`,
      newsId,
    );
  }

  async notifyNewEvent(eventId: string, title: string): Promise<void> {
    await this.createBroadcastNotification(
      'event',
      `New Event: ${title}`,
      `A new event "${title}" has been scheduled. Reserve your spot!`,
      eventId,
    );
  }

  async notifyNewCourse(courseId: string, title: string): Promise<void> {
    await this.createBroadcastNotification(
      'course',
      `New Course: ${title}`,
      `A new course "${title}" is now available for enrollment!`,
      courseId,
    );
  }

  async notifyNewProduct(productId: string, title: string): Promise<void> {
    await this.createBroadcastNotification(
      'product',
      `New Product: ${title}`,
      `A new product "${title}" has been released. Explore it now!`,
      productId,
    );
  }

  async notifyNewService(serviceId: string, title: string): Promise<void> {
    await this.createBroadcastNotification(
      'service',
      `New Service: ${title}`,
      `A new service "${title}" is now available!`,
      serviceId,
    );
  }

  // ─────────────────────────────────────────────────────────────────
  // PRIVATE HELPERS
  // ─────────────────────────────────────────────────────────────────

  async createBroadcastNotification(
    type: string,
    title: string,
    message: string,
    relatedEntityId?: string,
  ): Promise<void> {
    await this.createNotificationLog(null, type, message, relatedEntityId || '');
  }

  private async createNotificationLog(
    userId: string | null,
    type: string,
    message: string,
    relatedEntityId: string,
  ): Promise<void> {
    if (!type || type.trim().length === 0) {
      throw new Error('Notification type cannot be empty');
    }

    if (!message || message.trim().length < 5) {
      throw new Error('Notification message must be at least 5 characters long');
    }

    // If userId is null, this is a broadcast notification - create for all users
    if (!userId) {
      const allUsers = await this.db.user.findMany({
        select: { id: true },
      });

      for (const user of allUsers) {
        await this.db.notification.create({
          data: {
            userId: user.id,
            title: type.toUpperCase(),
            body: message,
            type,
            relatedEntityId,
            channel: 'in_app',
            status: 'unread',
          },
        });
      }
    } else {
      // Individual notification
      await this.db.notification.create({
        data: {
          userId,
          title: type.toUpperCase(),
          body: message,
          type,
          relatedEntityId,
          channel: 'in_app',
          status: 'unread',
        },
      });
    }

    // Also log in audit logs for compliance
    console.log(`📝 Notification logged: ${type} for entity ${relatedEntityId}`);
  }
}
