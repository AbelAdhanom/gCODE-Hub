import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { CreateContactMessageDto } from './dto/create-contact-message.dto';

@Injectable()
export class CommunicationService {
    constructor(private db: DatabaseService) {}

    // Public contact form — userId is optional (SupportTicket schema allows null).
    async submitContactMessage(dto: CreateContactMessageDto, userId?: string) {
        const ticket = await this.db.supportTicket.create({
            data: {
                subject: dto.subject,
                // Store the free-text message as a ticket message after creation.
                category: dto.category ?? 'general',
                priority: 'low',
                status: 'open',
                ...(userId && { userId }),
            },
        });

        // Store the actual message body as the first TicketMessage.
        await this.db.ticketMessage.create({
            data: {
                ticketId: ticket.id,
                message: `From: ${dto.fullName} <${dto.email}>\n\n${dto.message}`,
                ...(userId && { senderId: userId }),
            },
        });

        return {
            success: true,
            message: 'Your message has been received. We will respond within 1–2 business days.',
            ticketId: ticket.id,
        };
    }
}
