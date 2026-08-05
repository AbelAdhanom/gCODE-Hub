import { Controller, Get, Param } from '@nestjs/common';
import { CountdownService } from './countdown.service';

/**
 * GCH-137 — Countdown/deadline display logic (API-driven "time remaining")
 *
 * GET /api/v1/countdown/job/:id
 * GET /api/v1/countdown/tender/:id
 * GET /api/v1/countdown/event/:id
 */
@Controller('countdown')
export class CountdownController {
    constructor(private countdownService: CountdownService) { }

    @Get('job/:id')
    getJobCountdown(@Param('id') id: string) {
        return this.countdownService.getJobDeadline(id);
    }

    @Get('tender/:id')
    getTenderCountdown(@Param('id') id: string) {
        return this.countdownService.getTenderDeadline(id);
    }

    @Get('event/:id')
    getEventCountdown(@Param('id') id: string) {
        return this.countdownService.getEventDeadline(id);
    }
}
