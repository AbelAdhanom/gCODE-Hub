import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class AnalyticsRepository {
    constructor(private db: DatabaseService) {}

    // ── Dashboard stats ────────────────────────────────────────────────────

    async getDashboardStats() {
        const [
            totalUsers,
            activeCourses,
            openTickets,
            pendingInquiries,
            totalEnrollments,
            pendingInvites,
        ] = await Promise.all([
            this.db.user.count(),
            this.db.course.count({ where: { isPublished: true } }),
            this.db.supportTicket.count({ where: { status: 'open' } }),
            this.db.consultancyRequest.count({ where: { status: 'new' } }),
            this.db.enrollment.count(),
            this.db.invite.count({ where: { status: 'PENDING' } }),
        ]);

        return {
            totalUsers,
            activeCourses,
            openTickets,
            pendingInquiries,
            totalEnrollments,
            pendingInvites,
        };
    }

    // ── Full report ────────────────────────────────────────────────────────

    async getFullReport() {
        const [
            usersByRole,
            usersByStatus,
            enrollmentsByStatus,
            coursesByLevel,
            inquiriesByStatus,
            ticketsByStatus,
            ticketsByPriority,
        ] = await Promise.all([
            this.db.user.groupBy({ by: ['roleId'], _count: { _all: true } }),
            this.db.user.groupBy({ by: ['status'], _count: { _all: true } }),
            this.db.enrollment.groupBy({ by: ['status'], _count: { _all: true } }),
            this.db.course.groupBy({
                by: ['level'],
                where: { isPublished: true },
                _count: { _all: true },
            }),
            this.db.consultancyRequest.groupBy({
                by: ['status'],
                _count: { _all: true },
            }),
            this.db.supportTicket.groupBy({ by: ['status'], _count: { _all: true } }),
            this.db.supportTicket.groupBy({ by: ['priority'], _count: { _all: true } }),
        ]);

        return {
            users: {
                byRole:   usersByRole.map((r) => ({ roleId: r.roleId,  count: r._count._all })),
                byStatus: usersByStatus.map((r) => ({ status: r.status, count: r._count._all })),
            },
            enrollments: {
                byStatus: enrollmentsByStatus.map((r) => ({ status: r.status, count: r._count._all })),
            },
            courses: {
                byLevel: coursesByLevel.map((r) => ({ level: r.level, count: r._count._all })),
            },
            inquiries: {
                byStatus: inquiriesByStatus.map((r) => ({ status: r.status, count: r._count._all })),
            },
            tickets: {
                byStatus:   ticketsByStatus.map((r) => ({ status: r.status,   count: r._count._all })),
                byPriority: ticketsByPriority.map((r) => ({ priority: r.priority, count: r._count._all })),
            },
        };
    }
}
