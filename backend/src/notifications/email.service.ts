import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger('EmailService');

  constructor() {
    const smtpHost = process.env.SMTP_HOST || 'localhost';
    const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, '').trim();

    this.transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465, // true for 465, false for other ports
      ...(smtpUser && smtpPass
        ? { auth: { user: smtpUser, pass: smtpPass } }
        : {}),
    });
  }

  async sendPasswordResetOtpEmail(email: string, otp: string): Promise<void> {
    const isDev = process.env.NODE_ENV !== 'production';
    const isSmtpConfigured = Boolean(
      process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.SMTP_FROM &&
      process.env.SMTP_HOST !== 'localhost'
    );

    if (!isSmtpConfigured) {
      if (isDev) {
        this.logger.warn(`⚠️ [DEV MODE] SMTP not configured. Password reset OTP for ${email}:`);
        console.log(`\n======================================================`);
        console.log(`🔑 [DEV MODE] PASSWORD RESET OTP FOR: ${email}`);
        console.log(`   Verification Code: ${otp} (Valid for 15 minutes)`);
        console.log(`======================================================\n`);
        return;
      }
      throw new Error('Password reset email is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS, and SMTP_FROM.');
    }

    const fromAddress = process.env.SMTP_FROM
      ? (process.env.SMTP_FROM.includes('<') ? process.env.SMTP_FROM : `"gCODE-Hub" <${process.env.SMTP_FROM.trim()}>`)
      : '"gCODE-Hub" <Gcodehub4@gmail.com>';

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your gCODE-Hub Verification Code</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0f172a; color: #f8fafc; margin: 0; padding: 24px; }
    .card { max-width: 500px; margin: 0 auto; background: #1e293b; border-radius: 14px; border: 1px solid #334155; padding: 36px 32px; box-shadow: 0 8px 30px rgba(0,0,0,0.35); text-align: center; }
    .brand { font-size: 26px; font-weight: 800; color: #38bdf8; margin-bottom: 20px; letter-spacing: -0.02em; }
    .brand span { color: #f97316; }
    h2 { font-size: 20px; font-weight: 700; color: #ffffff; margin: 0 0 12px; }
    p { font-size: 14px; line-height: 1.6; color: #94a3b8; margin: 12px 0; }
    .otp-container { margin: 28px 0; }
    .otp-code { display: inline-block; font-size: 38px; font-weight: 800; letter-spacing: 10px; color: #f97316; background: #0f172a; padding: 14px 28px; border-radius: 12px; border: 1.5px solid #fdba74; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .warning { font-size: 13px; color: #cbd5e1; background: rgba(249, 115, 22, 0.1); border: 1px solid rgba(249, 115, 22, 0.25); border-radius: 8px; padding: 10px 14px; margin: 20px 0 0; }
    .footer { font-size: 12px; color: #64748b; border-top: 1px solid #334155; padding-top: 20px; margin-top: 28px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">gCODE-<span>Hub</span></div>
    <h2>Password Reset Verification Code</h2>
    <p>We received a request to reset your gCODE-Hub password. Use the 6-digit verification code below:</p>
    <div class="otp-container">
      <div class="otp-code">${otp}</div>
    </div>
    <div class="warning">
      ⏰ This code expires in <strong>15 minutes</strong>. Never share this code with anyone.
    </div>
    <p style="margin-top: 16px;">If you didn't request a password reset, you can safely ignore this email.</p>
    <div class="footer">
      This is an automated security message from gCODE-Hub. Please do not reply directly.
    </div>
  </div>
</body>
</html>
    `;

    try {
      await this.transporter.sendMail({
        from: fromAddress,
        to: email,
        subject: `${otp} is your gCODE-Hub password reset code`,
        text: `We received a request to reset your gCODE-Hub password.\n\nYour 6-digit verification code is: ${otp}\n\nThis code will expire in 15 minutes. Never share this code with anyone.\nIf you did not request this, please ignore this email.`,
        html: htmlContent,
      });
      this.logger.log(`📧 Password reset OTP sent to ${email}`);
    } catch (error) {
      if (isDev) {
        this.logger.warn(
          `⚠️ [DEV MODE] SMTP delivery failed (${error instanceof Error ? error.message : 'Unknown'}). Falling back to console:`,
        );
        console.log(`\n======================================================`);
        console.log(`🔑 [DEV MODE] PASSWORD RESET OTP (FALLBACK) FOR: ${email}`);
        console.log(`   Verification Code: ${otp} (Valid for 15 minutes)`);
        console.log(`======================================================\n`);
        return;
      }
      throw error;
    }
  }

  async sendPasswordResetEmail(email: string, resetUrl: string): Promise<void> {
    const isDev = process.env.NODE_ENV !== 'production';
    const isSmtpConfigured = Boolean(
      process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.SMTP_FROM &&
      process.env.SMTP_HOST !== 'localhost'
    );

    if (!isSmtpConfigured) {
      if (isDev) {
        this.logger.warn(`⚠️ [DEV MODE] SMTP not configured. Password reset link for ${email}:`);
        console.log(`\n======================================================`);
        console.log(`🔑 [DEV MODE] PASSWORD RESET LINK FOR: ${email}`);
        console.log(`   Link: ${resetUrl}`);
        console.log(`======================================================\n`);
        return;
      }
      throw new Error('Password reset email is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS, and SMTP_FROM.');
    }

    const fromAddress = process.env.SMTP_FROM
      ? (process.env.SMTP_FROM.includes('<') ? process.env.SMTP_FROM : `"gCODE-Hub" <${process.env.SMTP_FROM.trim()}>`)
      : '"gCODE-Hub" <Gcodehub4@gmail.com>';

    try {
      await this.transporter.sendMail({
        from: fromAddress,
        to: email,
        subject: 'Reset your gCODE-Hub password',
        text: `We received a request to reset your gCODE-Hub password. This link expires in 30 minutes:\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
        html: `<p>We received a request to reset your gCODE-Hub password.</p><p><a href="${resetUrl}">Reset your password</a></p><p>This link expires in 30 minutes. If you did not request this, you can ignore this email.</p>`,
      });
      this.logger.log(`📧 Password reset email sent to ${email}`);
    } catch (error) {
      if (isDev) {
        this.logger.warn(
          `⚠️ [DEV MODE] SMTP delivery failed (${error instanceof Error ? error.message : 'Unknown'}). Falling back to console:`,
        );
        console.log(`\n======================================================`);
        console.log(`🔑 [DEV MODE] PASSWORD RESET LINK (FALLBACK) FOR: ${email}`);
        console.log(`   Link: ${resetUrl}`);
        console.log(`======================================================\n`);
        return;
      }
      throw error;
    }
  }

  async sendProposalConfirmationEmail(
    vendorEmail: string,
    vendorName: string,
    tenderTitle: string,
    tenderReference: string,
    proposalReference: string,
  ): Promise<void> {
    const emailBody = this.getProposalConfirmationTemplate(
      vendorName,
      tenderTitle,
      tenderReference,
      proposalReference,
    );

    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@gcode.com.et',
      to: vendorEmail,
      subject: `Proposal Submission Confirmation - ${tenderReference}`,
      html: emailBody,
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(
        `📧 Proposal confirmation email sent to ${vendorEmail} - Message ID: ${info.messageId}`,
      );
      console.log(`✅ Email sent successfully to ${vendorEmail}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.logger.warn(
        `⚠️  Failed to send email to ${vendorEmail}: ${errorMessage}`,
      );
      console.warn(`⚠️  Email sending failed (non-critical):`, errorMessage);
      // Don't throw - email failure shouldn't block proposal submission
    }
  }

  async sendApplicantStatusNotification(
    applicantEmail: string,
    applicantName: string,
    vacancyTitle: string,
    newStatus: string,
    pipelineStage: string,
  ): Promise<void> {
    // Email template based on status
    const emailTemplates = {
      shortlisted: this.getShortlistedTemplate(applicantName, vacancyTitle),
      rejected: this.getRejectedTemplate(applicantName, vacancyTitle),
      offered: this.getOfferedTemplate(applicantName, vacancyTitle),
      hired: this.getHiredTemplate(applicantName, vacancyTitle),
      interviewed: this.getInterviewedTemplate(applicantName, vacancyTitle),
    };

    const emailBody = emailTemplates[newStatus] || this.getGenericTemplate(applicantName, vacancyTitle, newStatus);

    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@gcode.com.et',
      to: applicantEmail,
      subject: `Update on your application for ${vacancyTitle}`,
      html: emailBody,
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(
        `📧 Applicant notification email sent to ${applicantEmail} - Message ID: ${info.messageId}`,
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.logger.warn(
        `⚠️  Failed to send email to ${applicantEmail}: ${errorMessage}`,
      );
    }
  }

  async sendGenericNotification(
    email: string,
    name: string,
    title: string,
    message: string,
  ): Promise<void> {
    const emailBody = `
<p>Dear ${name},</p>

<p>${message}</p>

<p>Best regards,<br/>
<strong>gCODE Hub Team</strong><br/>
gCODE Technologies Ethiopia</p>
    `;

    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@gcode.com.et',
      to: email,
      subject: title,
      html: emailBody,
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(
        `📧 Generic notification email sent to ${email} - Message ID: ${info.messageId}`,
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.logger.warn(
        `⚠️  Failed to send email to ${email}: ${errorMessage}`,
      );
    }
  }

  async sendInterviewScheduledNotification(
    applicantEmail: string,
    applicantName: string,
    vacancyTitle: string,
    interviewDate: Date,
    meetingLink?: string,
  ): Promise<void> {
    const emailBody = `
<p>Dear ${applicantName},</p>

<p>Great news! You have been scheduled for an interview for the position of <strong>${vacancyTitle}</strong>.</p>

<h3>Interview Details:</h3>
<ul>
  <li><strong>Date & Time:</strong> ${interviewDate.toLocaleString()}</li>
  ${meetingLink ? `<li><strong>Meeting Link:</strong> <a href="${meetingLink}">${meetingLink}</a></li>` : ''}
  <li>Please prepare any necessary documents and arrive 10 minutes early.</li>
</ul>

<p>We look forward to speaking with you!</p>

<p>Best regards,<br/>
<strong>Recruitment Team</strong><br/>
gCODE Technologies Ethiopia</p>
    `;

    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@gcode.com.et',
      to: applicantEmail,
      subject: `Interview Scheduled - ${vacancyTitle}`,
      html: emailBody,
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(
        `📧 Interview notification email sent to ${applicantEmail} - Message ID: ${info.messageId}`,
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.logger.warn(
        `⚠️  Failed to send email to ${applicantEmail}: ${errorMessage}`,
      );
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // EMAIL TEMPLATES
  // ─────────────────────────────────────────────────────────────────

  private getShortlistedTemplate(applicantName: string, vacancyTitle: string): string {
    return `
<p>Dear ${applicantName},</p>

<p>Congratulations! We are pleased to inform you that you have been shortlisted for the next round of our recruitment process for the position of <strong>${vacancyTitle}</strong>.</p>

<p>Your application impressed us, and we would like to move forward with your candidacy. You will be contacted shortly with details about the next steps.</p>

<p>Thank you for your interest in joining our team!</p>

<p>Best regards,<br/>
<strong>Recruitment Team</strong><br/>
gCODE Technologies Ethiopia</p>
    `;
  }

  private getRejectedTemplate(applicantName: string, vacancyTitle: string): string {
    return `
<p>Dear ${applicantName},</p>

<p>Thank you for your interest in the position of <strong>${vacancyTitle}</strong>. We appreciate the time and effort you invested in your application.</p>

<p>After careful consideration, we regret to inform you that we have decided to move forward with other candidates whose qualifications more closely match our current needs.</p>

<p>We encourage you to apply for future opportunities at our organization. We appreciate your interest!</p>

<p>Best regards,<br/>
<strong>Recruitment Team</strong><br/>
gCODE Technologies Ethiopia</p>
    `;
  }

  private getOfferedTemplate(applicantName: string, vacancyTitle: string): string {
    return `
<p>Dear ${applicantName},</p>

<p>Excellent news! We are delighted to offer you the position of <strong>${vacancyTitle}</strong>.</p>

<p>Your qualifications and experience make you an outstanding fit for our team. Please find the detailed offer in the attached document. We look forward to welcoming you to our organization!</p>

<p>Kindly confirm your acceptance at your earliest convenience.</p>

<p>Best regards,<br/>
<strong>Recruitment Team</strong><br/>
gCODE Technologies Ethiopia</p>
    `;
  }

  private getHiredTemplate(applicantName: string, vacancyTitle: string): string {
    return `
<p>Dear ${applicantName},</p>

<p>Welcome to our team! We are excited to confirm that you have been hired for the position of <strong>${vacancyTitle}</strong>.</p>

<p>Your onboarding will begin shortly. Please check your email for additional information regarding your start date and orientation process.</p>

<p>We look forward to working with you!</p>

<p>Best regards,<br/>
<strong>Human Resources Team</strong><br/>
gCODE Technologies Ethiopia</p>
    `;
  }

  private getInterviewedTemplate(applicantName: string, vacancyTitle: string): string {
    return `
<p>Dear ${applicantName},</p>

<p>Thank you for taking the time to interview with us for the position of <strong>${vacancyTitle}</strong>. We appreciated the opportunity to learn more about your qualifications and experience.</p>

<p>We will review your interview and get back to you with the next steps shortly.</p>

<p>Best regards,<br/>
<strong>Recruitment Team</strong><br/>
gCODE Technologies Ethiopia</p>
    `;
  }

  private getGenericTemplate(applicantName: string, vacancyTitle: string, status: string): string {
    return `
<p>Dear ${applicantName},</p>

<p>This is an update regarding your application for the position of <strong>${vacancyTitle}</strong>.</p>

<p><strong>Application Status:</strong> ${status}</p>

<p>We will contact you shortly with more details.</p>

<p>Best regards,<br/>
<strong>Recruitment Team</strong><br/>
gCODE Technologies Ethiopia</p>
    `;
  }

  private getProposalConfirmationTemplate(
    vendorName: string,
    tenderTitle: string,
    tenderReference: string,
    proposalReference: string,
  ): string {
    return `
<html>
  <head>
    <style>
      body { font-family: Arial, sans-serif; color: #333; line-height: 1.6; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9fafb; }
      .header { background: linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; }
      .content { background: white; padding: 30px; }
      .footer { background: #f3f4f6; padding: 20px; border-radius: 0 0 8px 8px; font-size: 0.85em; color: #666; text-align: center; }
      .success-badge { display: inline-block; background: #10b981; color: white; padding: 8px 16px; border-radius: 4px; font-weight: bold; margin: 10px 0; }
      .detail-box { background: #f0f4f8; border-left: 4px solid #8b5cf6; padding: 15px; margin: 15px 0; }
      .detail-row { margin: 10px 0; }
      .label { font-weight: bold; color: #8b5cf6; }
      h2 { color: #8b5cf6; margin-top: 0; }
      a { color: #8b5cf6; text-decoration: none; }
      a:hover { text-decoration: underline; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1 style="margin: 0;">Proposal Submitted Successfully ✓</h1>
      </div>
      <div class="content">
        <p>Dear <strong>${vendorName}</strong>,</p>
        
        <p>Thank you for submitting your proposal! We have successfully received your bid and have assigned a reference number for tracking.</p>
        
        <div class="success-badge">✓ Submission Confirmed</div>
        
        <h2>Tender Information</h2>
        <div class="detail-box">
          <div class="detail-row">
            <span class="label">Tender Title:</span> ${tenderTitle}
          </div>
          <div class="detail-row">
            <span class="label">Tender Reference:</span> <strong>${tenderReference}</strong>
          </div>
          <div class="detail-row">
            <span class="label">Your Proposal Reference:</span> <strong style="color: #10b981; font-size: 1.1em;">${proposalReference}</strong>
          </div>
          <div class="detail-row">
            <span class="label">Submitted:</span> ${new Date().toLocaleString('en-GB', { 
              day: 'numeric', month: 'short', year: 'numeric',
              hour: '2-digit', minute: '2-digit'
            })}
          </div>
        </div>
        
        <h2>What Happens Next?</h2>
        <ol>
          <li>Our procurement team will review all submissions after the closing date.</li>
          <li>Shortlisted vendors will be contacted for clarifications (if needed).</li>
          <li>Final decisions will be communicated via email.</li>
          <li>Unsuccessful vendors will also be notified.</li>
        </ol>
        
        <p><strong>Important:</strong> Please keep your reference number <strong>${proposalReference}</strong> for your records. Use this number in any future correspondence regarding this tender.</p>
        
        <p>If you have any questions about this tender or your proposal, please contact our procurement team.</p>
        
        <p>
          Best regards,<br/>
          <strong>Procurement Team</strong><br/>
          <strong>gCODE Technologies Ethiopia</strong><br/>
          Email: <a href="mailto:procure@gcode.com.et">procure@gcode.com.et</a><br/>
          Phone: +251 922 941 367<br/>
          Debre Berhan, Ethiopia
        </p>
      </div>
      <div class="footer">
        <p>© 2026 gCODE Technologies Ethiopia. All rights reserved.</p>
        <p>This is an automated message. Please do not reply to this email.</p>
      </div>
    </div>
  </body>
</html>
    `;
  }
}
