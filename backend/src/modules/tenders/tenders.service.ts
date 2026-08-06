import { Injectable } from '@nestjs/common';
import { TendersRepository } from './tenders.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { NotificationsService } from '../notifications/notifications.service';
import { SubmitProposalDto } from './dto/submit-proposal.dto';
import { QueryTendersDto } from './dto/query-tenders.dto';

@Injectable()
export class TendersService {
    constructor(
        private repo: TendersRepository,
        private auditLogs: AuditLogsService,
        private notifications: NotificationsService,
    ) { }

    // ─── Public ───────────────────────────────────────────────────────────────

    getPublishedTenders(query: QueryTendersDto) {
        return this.repo.findPublished(query);
    }

    getTenderBySlug(slug: string) {
        return this.repo.findBySlug(slug);
    }

    // ─── Proposals ────────────────────────────────────────────────────────────

    async submitProposal(tenderId: string, userId: string, dto: SubmitProposalDto) {
        const proposal = await this.repo.submitProposal(
            tenderId,
            userId,
            dto.proposalUrl,
            dto.notes,
        );

        await this.auditLogs.record({
            actorId: userId,
            action: 'create',
            entity: 'tender_proposal',
            entityId: proposal.id,
        });

        // Send confirmation email — fire and forget
        this.notifications.sendTenderProposalConfirmationEmail(
            proposal.user.email,
            proposal.user.fullName ?? 'Vendor',
            proposal.tender.title,
            proposal.id,
        ).catch(() => { /* email failure must not break the response */ });

        return {
            success: true,
            message: 'Proposal submitted successfully. A confirmation email has been sent.',
            data: {
                referenceNumber: proposal.id,
                tenderTitle: proposal.tender.title,
                tenderReferenceNumber: proposal.tender.referenceNumber,
                submittedAt: proposal.submittedAt,
            },
        };
    }

    async getMyProposals(userId: string) {
        const proposals = await this.repo.findMyProposals(userId);
        return { success: true, data: proposals };
    }
}
