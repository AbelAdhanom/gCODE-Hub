import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

export interface DeadlineInfo {
    deadline: Date | null;
    isExpired: boolean;
    daysRemaining: number | null;
    hoursRemaining: number | null;
    minutesRemaining: number | null;
    totalSecondsRemaining: number | null;
    displayLabel: string;
}

@Injectable()
export class CountdownService {
    constructor(private db: DatabaseService) { }

    /**
     * Calculates time remaining until a deadline.
     * Used by job, tender, and event endpoints.
     */
    computeCountdown(deadline: Date | null): DeadlineInfo {
        if (!deadline) {
            return {
                deadline: null,
                isExpired: false,
                daysRemaining: null,
                hoursRemaining: null,
                minutesRemaining: null,
                totalSecondsRemaining: null,
                displayLabel: 'No deadline set',
            };
        }

        const now = new Date();
        const diffMs = deadline.getTime() - now.getTime();

        if (diffMs <= 0) {
            return {
                deadline,
                isExpired: true,
                daysRemaining: 0,
                hoursRemaining: 0,
                minutesRemaining: 0,
                totalSecondsRemaining: 0,
                displayLabel: 'Deadline passed',
            };
        }

        const totalSeconds = Math.floor(diffMs / 1000);
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);

        let displayLabel: string;
        if (days > 1)        displayLabel = `${days} days remaining`;
        else if (days === 1) displayLabel = `1 day remaining`;
        else if (hours > 1)  displayLabel = `${hours} hours remaining`;
        else if (hours === 1) displayLabel = `1 hour remaining`;
        else                 displayLabel = `${minutes} minutes remaining`;

        return {
            deadline,
            isExpired: false,
            daysRemaining: days,
            hoursRemaining: hours,
            minutesRemaining: minutes,
            totalSecondsRemaining: totalSeconds,
            displayLabel,
        };
    }

    // ─── Per-entity countdown lookups ─────────────────────────────────────

    async getJobDeadline(id: string): Promise<DeadlineInfo> {
        const job = await this.db.job.findUnique({
            where: { id },
            select: { deadline: true },
        });
        return this.computeCountdown(job?.deadline ?? null);
    }

    async getTenderDeadline(id: string): Promise<DeadlineInfo> {
        const tender = await this.db.tender.findUnique({
            where: { id },
            select: { deadline: true },
        });
        return this.computeCountdown(tender?.deadline ?? null);
    }

    async getEventDeadline(id: string): Promise<DeadlineInfo> {
        const event = await this.db.event.findUnique({
            where: { id },
            select: { startsAt: true },
        });
        return this.computeCountdown(event?.startsAt ?? null);
    }
}
