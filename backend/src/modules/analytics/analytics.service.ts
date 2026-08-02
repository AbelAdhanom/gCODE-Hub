import { Injectable } from '@nestjs/common';
import { AnalyticsRepository } from './analytics.repository';

@Injectable()
export class AnalyticsService {
    constructor(private repo: AnalyticsRepository) {}

    getDashboardStats() {
        return this.repo.getDashboardStats();
    }

    getFullReport() {
        return this.repo.getFullReport();
    }
}
