import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuditLogsService } from './audit-logs.service';

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    if (!req) {
      return next.handle();
    }

    const method = req.method?.toUpperCase();
    const url = req.originalUrl || req.url || '';

    // Only audit mutating actions (POST, PUT, PATCH, DELETE) or export actions
    const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
    const isExport = url.toLowerCase().includes('export');

    if (!isMutating && !isExport) {
      return next.handle();
    }

    // Skip public login/register/forgot-password - AuthService handles auth events with custom metadata
    if (
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/forgot-password')
    ) {
      return next.handle();
    }

    return next.handle().pipe(
      tap({
        next: (resData) => {
          this.recordAudit(req, resData);
        },
      }),
    );
  }

  private async recordAudit(req: any, resData: any) {
    try {
      const method = req.method?.toUpperCase();
      const url = req.originalUrl || req.url || '';

      let action: 'create' | 'update' | 'delete' | 'export' = 'update';
      if (url.toLowerCase().includes('export')) {
        action = 'export';
      } else if (method === 'POST') {
        action = 'create';
      } else if (method === 'DELETE') {
        action = 'delete';
      } else if (method === 'PUT' || method === 'PATCH') {
        action = 'update';
      }

      const entity = this.extractEntity(url);
      const entityId = req.params?.id || resData?.data?.id || resData?.id || null;
      const userId = req.user?.userId || req.user?.id || null;

      const rawIp =
        req.headers['x-forwarded-for'] ||
        req.socket?.remoteAddress ||
        req.ip ||
        '127.0.0.1';
      const ipAddress = Array.isArray(rawIp)
        ? rawIp[0]
        : String(rawIp).split(',')[0].trim().replace(/^::ffff:/, '');

      // Sanitize payload changes
      let changes: any = undefined;
      if (req.body && typeof req.body === 'object') {
        changes = { ...req.body };
        delete changes.password;
        delete changes.passwordHash;
        delete changes.token;
        delete changes.refreshToken;
        delete changes.currentPassword;
        delete changes.newPassword;
      }

      await this.auditLogsService.log({
        userId,
        action,
        entity,
        entityId: entityId ? String(entityId) : null,
        changes: changes && Object.keys(changes).length > 0 ? changes : undefined,
        ipAddress: ipAddress || '127.0.0.1',
      });
    } catch {
      // Never block or break request on audit recording error
    }
  }

  private extractEntity(url: string): string {
    const cleanUrl = url.split('?')[0];
    const parts = cleanUrl.split('/').filter(Boolean);

    const adminIndex = parts.indexOf('admin');
    let raw = '';
    if (adminIndex !== -1 && parts[adminIndex + 1]) {
      raw = parts[adminIndex + 1];
    } else if (parts.length > 0) {
      raw = parts[parts.length - 1];
    }

    const mapping: Record<string, string> = {
      vacancies: 'Vacancy',
      internships: 'Internship',
      tenders: 'Tender',
      news: 'News',
      articles: 'News',
      events: 'Event',
      products: 'Product',
      services: 'Service',
      faqs: 'FAQ',
      communications: 'Communication',
      courses: 'Course',
      categories: 'Category',
      inquiries: 'Product Inquiry',
      applicants: 'Applicant',
      'training-applications': 'Training Application',
      users: 'User',
      settings: 'Settings',
    };

    return mapping[raw] || (raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : 'System');
  }
}
