import { Injectable } from '@nestjs/common';

@Injectable()
export class EmailService {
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

    // TODO: Integrate with actual email provider (SendGrid, Nodemailer, etc.)
    console.log(`📧 Email sent to ${applicantEmail}`, {
      subject: `Update on your application for ${vacancyTitle}`,
      body: emailBody,
    });
  }

  async sendInterviewScheduledNotification(
    applicantEmail: string,
    applicantName: string,
    vacancyTitle: string,
    interviewDate: Date,
    meetingLink?: string,
  ): Promise<void> {
    const emailBody = `
Dear ${applicantName},

Great news! You have been scheduled for an interview for the position of ${vacancyTitle}.

Interview Details:
- Date & Time: ${interviewDate.toLocaleString()}
${meetingLink ? `- Meeting Link: ${meetingLink}` : ''}
- Please prepare any necessary documents and arrive 10 minutes early.

We look forward to speaking with you!

Best regards,
Recruitment Team
    `;

    // TODO: Integrate with actual email provider
    console.log(`📧 Interview notification sent to ${applicantEmail}`, {
      subject: `Interview Scheduled - ${vacancyTitle}`,
      body: emailBody,
    });
  }

  // ─────────────────────────────────────────────────────────────────
  // EMAIL TEMPLATES
  // ─────────────────────────────────────────────────────────────────

  private getShortlistedTemplate(applicantName: string, vacancyTitle: string): string {
    return `
Dear ${applicantName},

Congratulations! We are pleased to inform you that you have been shortlisted for the next round of our recruitment process for the position of ${vacancyTitle}.

Your application impressed us, and we would like to move forward with your candidacy. You will be contacted shortly with details about the next steps.

Thank you for your interest in joining our team!

Best regards,
Recruitment Team
    `;
  }

  private getRejectedTemplate(applicantName: string, vacancyTitle: string): string {
    return `
Dear ${applicantName},

Thank you for your interest in the position of ${vacancyTitle}. We appreciate the time and effort you invested in your application.

After careful consideration, we regret to inform you that we have decided to move forward with other candidates whose qualifications more closely match our current needs.

We encourage you to apply for future opportunities at our organization. We appreciate your interest!

Best regards,
Recruitment Team
    `;
  }

  private getOfferedTemplate(applicantName: string, vacancyTitle: string): string {
    return `
Dear ${applicantName},

Excellent news! We are delighted to offer you the position of ${vacancyTitle}.

Your qualifications and experience make you an outstanding fit for our team. Please find the detailed offer in the attached document. We look forward to welcoming you to our organization!

Kindly confirm your acceptance at your earliest convenience.

Best regards,
Recruitment Team
    `;
  }

  private getHiredTemplate(applicantName: string, vacancyTitle: string): string {
    return `
Dear ${applicantName},

Welcome to our team! We are excited to confirm that you have been hired for the position of ${vacancyTitle}.

Your onboarding will begin shortly. Please check your email for additional information regarding your start date and orientation process.

We look forward to working with you!

Best regards,
Human Resources Team
    `;
  }

  private getInterviewedTemplate(applicantName: string, vacancyTitle: string): string {
    return `
Dear ${applicantName},

Thank you for taking the time to interview with us for the position of ${vacancyTitle}. We appreciated the opportunity to learn more about your qualifications and experience.

We will review your interview and get back to you with the next steps shortly.

Best regards,
Recruitment Team
    `;
  }

  private getGenericTemplate(applicantName: string, vacancyTitle: string, status: string): string {
    return `
Dear ${applicantName},

This is an update regarding your application for the position of ${vacancyTitle}.

Application Status: ${status}

We will contact you shortly with more details.

Best regards,
Recruitment Team
    `;
  }
}
