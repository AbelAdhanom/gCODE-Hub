import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { TenderStatus } from '@prisma/client';
import { DatabaseService } from '../../database/database.service';
import { QueryTendersDto } from './dto/query-tenders.dto';

@Injectable()
export class TendersRepository {
    constructor(private db: DatabaseService) { }

    // ─── Public ───────────────────────────────────────────────────────────────

    async findPublished(query: QueryTendersDto) {
        const { search, page = 1, limit = 10 } = query;
        const skip = (page - 1) * limit;

        const where: any = {
            status: TenderStatus.published,
        };

        if (search) {
            where.OR = [
                { title: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
            ];
        }

        const [data, total] = await Promise.all([
            this.db.tender.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true,
                    title: true,
                    slug: true,
                    description: true,
                    referenceNumber: true,
                    estimatedBudget: true,
                    currency: true,
                    deadline: true,
                    status: true,
                    createdAt: true,
                },
            }),
            this.db.tender.count({ where }),
        ]);

        return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
    }

    async findBySlug(slug: string) {
        const tender = await this.db.tender.findUnique({
            where: { slug },
            include: { category: true },
        });
        if (!tender || tender.status !== TenderStatus.published) {
            throw new NotFoundException('Tender not found');
        }
        return tender;
    }

    async findById(id: string) {
        const tender = await this.db.tender.findUnique({ where: { id } });
        if (!tender) throw new NotFoundException('Tender not found');
        return tender;
    }

    // ─── Proposals ────────────────────────────────────────────────────────────

    async submitProposal(tenderId: string, userId: string, proposalUrl?: string, notes?: string) {
        const tender = await this.findById(tenderId);

        if (tender.status !== TenderStatus.published) {
            throw new BadRequestException('This tender is not accepting proposals');
        }

        if (tender.deadline && tender.deadline < new Date()) {
            throw new BadRequestException('The deadline for this tender has passed');
        }

        const existing = await this.db.tenderProposal.findUnique({
            where: { tenderId_userId: { tenderId, userId } },
        });
        if (existing) throw new ConflictException('You have already submitted a proposal for this tender');

        return this.db.tenderProposal.create({
            data: { tenderId, userId, proposalUrl, notes },
            include: {
                tender: { select: { title: true, referenceNumber: true } },
                user: { select: { email: true, fullName: true } },
            },
        });
    }

    async findMyProposals(userId: string) {
        return this.db.tenderProposal.findMany({
            where: { userId },
            include: {
                tender: {
                    select: { id: true, title: true, deadline: true, status: true, referenceNumber: true },
                },
            },
            orderBy: { submittedAt: 'desc' },
        });
    }
}
