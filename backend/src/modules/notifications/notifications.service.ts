import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class NotificationsService {
    private readonly logger = new Logger(NotificationsService.name);

    /**
     * TODO: Replace with real email provider (Nodemailer/SendGrid/SES).
     * For now logs the invite link to the console.
     */
    async sendInviteEmail(email: string, fullName: string, rawToken: string): Promise<void> {
        const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:5173';
        const link = `${frontendUrl}/accept-invite?token=${rawToken}`;
        this.logger.log(`[STUB] Invite email to ${email} (${fullName}): ${link}`);
    }
}
