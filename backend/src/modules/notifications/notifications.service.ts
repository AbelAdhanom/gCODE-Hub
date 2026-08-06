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

    /**
     * Sends a confirmation email to an applicant after they submit a job application.
     * Reference number is the application ID used to track status.
     *
     * TODO: Replace stub with real email provider (Nodemailer/SendGrid/SES).
     */
    async sendApplicationConfirmationEmail(
        email: string,
        fullName: string,
        jobTitle: string,
        referenceNumber: string,
    ): Promise<void> {
        const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:5173';
        const statusUrl = `${frontendUrl}/jobs/applications/${referenceNumber}`;

        this.logger.log(
            `[STUB] Application confirmation email to ${email} (${fullName})\n` +
            `  Job: ${jobTitle}\n` +
            `  Reference No: ${referenceNumber}\n` +
            `  Status URL: ${statusUrl}`,
        );
    }

    /**
     * Sends a confirmation email to a vendor after they submit a tender proposal.
     * Reference number is the proposal ID used to track status.
     *
     * TODO: Replace stub with real email provider (Nodemailer/SendGrid/SES).
     */
    async sendTenderProposalConfirmationEmail(
        email: string,
        fullName: string,
        tenderTitle: string,
        referenceNumber: string,
    ): Promise<void> {
        const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:5173';
        const statusUrl = `${frontendUrl}/tenders/proposals/${referenceNumber}`;

        this.logger.log(
            `[STUB] Tender proposal confirmation email to ${email} (${fullName})\n` +
            `  Tender: ${tenderTitle}\n` +
            `  Reference No: ${referenceNumber}\n` +
            `  Status URL: ${statusUrl}`,
        );
    }
}
