import { Body, Controller, Post, Req } from '@nestjs/common';
import { CommunicationService } from './communication.service';
import { CreateContactMessageDto } from './dto/create-contact-message.dto';
import { Request } from 'express';

// Public endpoint — no auth required. If a JWT is present in the
// Authorization header NestJS will not reject the request; we just
// won't attempt to decode it here (user field won't be on req).
@Controller('contact')
export class CommunicationController {
    constructor(private communicationService: CommunicationService) {}

    // POST /api/v1/contact
    @Post()
    submitContact(@Body() dto: CreateContactMessageDto, @Req() req: Request) {
        // Attach userId if the caller happens to be authenticated,
        // but do not enforce it.
        const userId = (req as any).user?.id;
        return this.communicationService.submitContactMessage(dto, userId);
    }
}
