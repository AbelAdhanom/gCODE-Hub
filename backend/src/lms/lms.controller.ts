import { Controller, Get, Post, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { LmsClientService } from './lms-client.service';
import { LmsSyncService } from './lms-sync.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

/**
 * GCH-148: Sync Status Dashboard Endpoints
 * GCH-152: Sync Error/Status Log Endpoints
 */
@Controller('v1/admin/lms')
@UseGuards(JwtAuthGuard, AdminGuard)
export class LmsController {
  constructor(
    private readonly lmsClient: LmsClientService,
    private readonly syncService: LmsSyncService,
  ) {}

  /**
   * Test LMS connection
   */
  @Get('health')
  async healthCheck() {
    const result = await this.lmsClient.testConnection();
    return {
      success: result.success,
      message: result.message,
      timestamp: new Date(),
    };
  }

  /**
   * Get current sync status
   */
  @Get('sync/status')
  async getSyncStatus() {
    const status = await this.syncService.getLastSyncStatus();
    const isSyncing = this.syncService.isSyncInProgress();

    return {
      success: true,
      data: {
        ...status,
        isSyncing,
      },
    };
  }

  /**
   * Manually trigger sync
   */
  @Post('sync/trigger')
  @HttpCode(HttpStatus.OK)
  async triggerSync() {
    const result = await this.syncService.triggerManualSync();

    return {
      success: result.success,
      message: result.message,
      data: {
        coursesAdded: result.coursesAdded,
        coursesUpdated: result.coursesUpdated,
        errors: result.errors,
      },
    };
  }

  /**
   * Get sync logs
   */
  @Get('sync/logs')
  async getSyncLogs(
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
    @Query('status') status?: string,
  ) {
    const result = await this.syncService.getSyncLogs({
      limit: limit ? parseInt(limit) : 50,
      offset: offset ? parseInt(offset) : 0,
      status,
    });

    return {
      success: true,
      data: result.data,
      total: result.total,
      limit: result.limit,
      offset: result.offset,
    };
  }

  /**
   * Get sync statistics
   */
  @Get('sync/stats')
  async getSyncStats() {
    const logs = await this.syncService.getSyncLogs({ limit: 100 });

    const totalSyncs = logs.total;
    const successfulSyncs = logs.data.filter((l: any) => l.status === 'success').length;
    const failedSyncs = logs.data.filter((l: any) => l.status === 'error').length;
    const avgDuration = logs.data.length > 0
      ? Math.round(
          logs.data.reduce((sum: number, l: any) => sum + (l.duration || 0), 0) /
            logs.data.length,
        )
      : 0;

    return {
      success: true,
      data: {
        totalSyncs,
        successfulSyncs,
        failedSyncs,
        successRate: totalSyncs > 0 ? ((successfulSyncs / totalSyncs) * 100).toFixed(1) + '%' : 'N/A',
        averageDuration: avgDuration + 's',
        lastSync: logs.data[0]?.startTime,
      },
    };
  }
}
