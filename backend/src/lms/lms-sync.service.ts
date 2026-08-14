import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { LmsClientService } from './lms-client.service';

/**
 * GCH-145: LMS Course Fetch & Cache Service
 * GCH-148: Sync Status Management
 * GCH-152: Sync Error Logging
 * 
 * Handles:
 * - Fetching courses from LMS
 * - Caching to local database
 * - Sync status tracking
 * - Error logging and recovery
 */
@Injectable()
export class LmsSyncService {
  private readonly logger = new Logger('LmsSyncService');
  private isSyncing = false;

  constructor(
    private readonly lmsClient: LmsClientService,
    private readonly db: DatabaseService,
  ) {}

  /**
   * GCH-145: Fetch and cache courses from LMS
   */
  async syncCoursesFromLms(): Promise<{
    success: boolean;
    message: string;
    coursesAdded: number;
    coursesUpdated: number;
    errors: any[];
  }> {
    if (this.isSyncing) {
      return {
        success: false,
        message: '⚠️  Sync already in progress',
        coursesAdded: 0,
        coursesUpdated: 0,
        errors: [],
      };
    }

    this.isSyncing = true;
    const startTime = Date.now();
    const errors: any[] = [];
    let coursesAdded = 0;
    let coursesUpdated = 0;

    const syncLog = await this.db.syncLog.create({
      data: {
        startTime: new Date(),
        status: 'in_progress',
        message: 'Starting LMS sync...',
        itemsProcessed: 0,
        itemsSucceeded: 0,
        itemsFailed: 0,
      },
    });

    try {
      this.logger.log('🔄 Starting LMS course sync...');

      // Test connection first
      const connTest = await this.lmsClient.testConnection();
      if (!connTest.success) {
        throw new Error(connTest.message);
      }

      // Fetch all courses from LMS
      const lmsCourses = await this.lmsClient.getCourses({ limit: 1000 });
      this.logger.log(`📚 Retrieved ${lmsCourses.length} courses from LMS`);

      // Process each course
      for (const lmsCourse of lmsCourses) {
        try {
          const mappedCourse = this.mapLmsCourseToSchema(lmsCourse);

          // Check if course exists
          const existingCourse = await this.db.course.findFirst({
            where: { lmsCourseid: mappedCourse.lmsCourseid },
          });

          if (existingCourse) {
            // Update existing course
            await this.db.course.update({
              where: { id: existingCourse.id },
              data: {
                ...mappedCourse,
                lastSyncedAt: new Date(),
              },
            });
            coursesUpdated++;
            this.logger.debug(`✏️  Updated course: ${mappedCourse.title}`);
          } else {
            // Create new course
            await this.db.course.create({
              data: {
                ...mappedCourse,
                lastSyncedAt: new Date(),
              },
            });
            coursesAdded++;
            this.logger.debug(`✨ Created course: ${mappedCourse.title}`);
          }
        } catch (error) {
          errors.push({
            lmsCourseId: lmsCourse.id,
            error: error.message,
          });
          this.logger.error(`❌ Error processing course: ${error.message}`);
        }
      }

      // Update sync log
      await this.db.syncLog.update({
        where: { id: syncLog.id },
        data: {
          status: 'success',
          message: `✅ Sync completed: ${coursesAdded} added, ${coursesUpdated} updated`,
          endTime: new Date(),
          itemsProcessed: lmsCourses.length,
          itemsSucceeded: coursesAdded + coursesUpdated,
          itemsFailed: errors.length,
          duration: Math.round((Date.now() - startTime) / 1000),
        },
      });

      this.logger.log(`✅ LMS sync completed in ${Math.round((Date.now() - startTime) / 1000)}s`);

      return {
        success: true,
        message: `✅ Sync completed: ${coursesAdded} added, ${coursesUpdated} updated${errors.length > 0 ? `, ${errors.length} errors` : ''}`,
        coursesAdded,
        coursesUpdated,
        errors,
      };
    } catch (error) {
      this.logger.error(`❌ Sync failed: ${error.message}`);

      // Log error
      await this.db.syncLog.update({
        where: { id: syncLog.id },
        data: {
          status: 'error',
          message: `❌ Sync failed: ${error.message}`,
          endTime: new Date(),
          errorMessage: error.message,
          itemsProcessed: 0,
          itemsFailed: 1,
          duration: Math.round((Date.now() - startTime) / 1000),
        },
      });

      return {
        success: false,
        message: `❌ Sync failed: ${error.message}`,
        coursesAdded: 0,
        coursesUpdated: 0,
        errors: [{ error: error.message }],
      };
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * GCH-146: Map LMS course fields to gCODE-Hub schema
   */
  private mapLmsCourseToSchema(lmsCourse: any): any {
    // Map from different LMS systems
    const lmsType = process.env.LMS_SYSTEM || 'moodle';

    let mapped: any = {
      lmsCourseid: String(lmsCourse.id || lmsCourse.externalId),
      title: lmsCourse.fullname || lmsCourse.name || 'Untitled Course',
      description: lmsCourse.summary || lmsCourse.description || '',
      category: lmsCourse.category?.name || lmsCourse.categoryName || 'General',
      level: this.determineLevelFromLms(lmsCourse),
      duration: lmsCourse.duration || '4-6 weeks',
      price: lmsCourse.cost ? parseInt(lmsCourse.cost) : null,
      currency: lmsCourse.currency || 'ETB',
      slug: this.generateSlug(lmsCourse.fullname || lmsCourse.name),
      isPublished: lmsCourse.visible !== false && lmsCourse.visible !== 0,
    };

    // Map trainer if available
    if (lmsCourse.teacher || lmsCourse.instructor) {
      const trainerName = lmsCourse.teacher?.name || lmsCourse.instructor?.name || '';
      // We'll handle trainer linking separately
      mapped.lmsTrainerId = lmsCourse.teacher?.id || lmsCourse.instructor?.id;
    }

    // Map schedule
    if (lmsCourse.startdate) {
      mapped.startDate = new Date(lmsCourse.startdate * 1000);
    }
    if (lmsCourse.enddate) {
      mapped.endDate = new Date(lmsCourse.enddate * 1000);
    }

    // Map modules/content
    if (lmsCourse.sections || lmsCourse.modules) {
      const modules = (lmsCourse.sections || lmsCourse.modules || []).map(
        (m: any) => m.name || m.title,
      );
      mapped.modules = JSON.stringify(modules);
    }

    return mapped;
  }

  private determineLevelFromLms(lmsCourse: any): string {
    const levelField = lmsCourse.level || lmsCourse.difficulty || lmsCourse.complexity || '';
    const levelLower = String(levelField).toLowerCase();

    if (levelLower.includes('advanced') || levelLower.includes('expert') || levelLower.includes('3')) {
      return 'Advanced';
    } else if (levelLower.includes('intermediate') || levelLower.includes('2')) {
      return 'Intermediate';
    }
    return 'Beginner';
  }

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 100) + '-' + Date.now();
  }

  /**
   * GCH-148: Get last sync status
   */
  async getLastSyncStatus(): Promise<any> {
    const lastSync = await this.db.syncLog.findFirst({
      orderBy: { startTime: 'desc' },
      take: 1,
    });

    return {
      lastSync: lastSync?.startTime,
      status: lastSync?.status || 'never',
      message: lastSync?.message || 'No sync performed yet',
      duration: lastSync?.duration,
      itemsProcessed: lastSync?.itemsProcessed || 0,
      itemsSucceeded: lastSync?.itemsSucceeded || 0,
      itemsFailed: lastSync?.itemsFailed || 0,
    };
  }

  /**
   * GCH-152: Get sync logs with filtering
   */
  async getSyncLogs(params?: {
    limit?: number;
    offset?: number;
    status?: string;
  }): Promise<any> {
    const limit = params?.limit || 50;
    const offset = params?.offset || 0;

    const where: any = {};
    if (params?.status) {
      where.status = params.status;
    }

    const [logs, total] = await Promise.all([
      this.db.syncLog.findMany({
        where,
        orderBy: { startTime: 'desc' },
        skip: offset,
        take: limit,
      }),
      this.db.syncLog.count({ where }),
    ]);

    return {
      data: logs,
      total,
      limit,
      offset,
    };
  }

  /**
   * GCH-147: Error recovery and fallback handling
   */
  async handleSyncError(error: any, fallbackAction?: () => Promise<any>): Promise<void> {
    this.logger.error(`⚠️  Sync error occurred: ${error.message}`);

    // Log error to database
    await this.db.syncLog.create({
      data: {
        startTime: new Date(),
        endTime: new Date(),
        status: 'error',
        message: `Error: ${error.message}`,
        errorMessage: error.message,
        itemsProcessed: 0,
        itemsFailed: 1,
        duration: 0,
      },
    });

    // Execute fallback action if provided
    if (fallbackAction) {
      try {
        this.logger.log('🔄 Executing fallback action...');
        await fallbackAction();
        this.logger.log('✅ Fallback action completed');
      } catch (fallbackError) {
        this.logger.error(`❌ Fallback action failed: ${fallbackError.message}`);
      }
    }
  }

  /**
   * Manual sync trigger
   */
  async triggerManualSync(): Promise<any> {
    return this.syncCoursesFromLms();
  }

  /**
   * Get sync status (is syncing now?)
   */
  isSyncInProgress(): boolean {
    return this.isSyncing;
  }
}
