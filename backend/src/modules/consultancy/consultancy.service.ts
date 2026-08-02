import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { CreateConsultancyRequestDto } from './dto/create-consultancy-request.dto';
import { CreateSoftwareInquiryDto } from './dto/create-software-inquiry.dto';

@Injectable()
export class ConsultancyService {
    constructor(private db: DatabaseService) {}

    // Schema requires userId — submissions need an authenticated user.
    async submitConsultancyRequest(userId: string, dto: CreateConsultancyRequestDto) {
        const record = await this.db.consultancyRequest.create({
            data: {
                userId,
                subject: dto.subject,
                description: dto.description,
                attachmentUrl: dto.attachmentUrl ?? null,
                status: 'new',
            },
        });

        return {
            success: true,
            message: 'Your consultancy request has been submitted. We will be in touch shortly.',
            id: record.id,
        };
    }

    async submitSoftwareInquiry(userId: string, dto: CreateSoftwareInquiryDto) {
        const record = await this.db.softwareInquiry.create({
            data: {
                userId,
                projectName: dto.projectName,
                scope: dto.scope,
                budget: dto.budget ?? null,
                timeline: dto.timeline ?? null,
                attachmentUrl: dto.attachmentUrl ?? null,
                status: 'new',
            },
        });

        return {
            success: true,
            message: 'Your software inquiry has been submitted. We will review it and contact you.',
            id: record.id,
        };
    }
}
