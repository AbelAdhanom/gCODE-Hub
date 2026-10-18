import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { databaseConfig } from '../config/database.config';

@Injectable()
export class DatabaseService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(DatabaseService.name);

    async onModuleInit() {
        await this.$connect();
        this.logger.log(
            `Database connected — host: ${databaseConfig.host}, db: ${databaseConfig.dbName}`,
        );
        await this.seedDefaults();
    }

    private async seedDefaults() {
        try {
            const bcrypt = await import('bcrypt');
            // Ensure roles
            let adminRole = await this.role.findFirst({ where: { name: 'admin' } });
            if (!adminRole) {
                adminRole = await this.role.create({ data: { name: 'admin', description: 'Administrator role' } });
            }
            let learnerRole = await this.role.findFirst({ where: { name: 'learner' } });
            if (!learnerRole) {
                learnerRole = await this.role.create({ data: { name: 'learner', description: 'Learner/User role' } });
            }

            // Ensure default admin: admin@example.com / admin123
            const adminHash = await bcrypt.hash('admin123', 10);
            await this.user.upsert({
                where: { email: 'admin@example.com' },
                update: {},
                create: {
                    email: 'admin@example.com',
                    fullName: 'Administrator',
                    passwordHash: adminHash,
                    roleId: adminRole.id,
                    status: 'active',
                    emailVerified: true,
                },
            });

            // Ensure active admin: amanualegezahegne2066@gmail.com / Aman20663551@
            const amanAdminHash = await bcrypt.hash('Aman20663551@', 10);
            await this.user.upsert({
                where: { email: 'amanualegezahegne2066@gmail.com' },
                update: {
                    passwordHash: amanAdminHash,
                    roleId: adminRole.id,
                    status: 'active',
                    emailVerified: true,
                },
                create: {
                    email: 'amanualegezahegne2066@gmail.com',
                    fullName: 'Amanuel Gezahegne',
                    passwordHash: amanAdminHash,
                    roleId: adminRole.id,
                    status: 'active',
                    emailVerified: true,
                },
            });

            // Ensure default user: user@gcode.et / user123
            const userHash = await bcrypt.hash('user123', 10);
            await this.user.upsert({
                where: { email: 'user@gcode.et' },
                update: {},
                create: {
                    email: 'user@gcode.et',
                    fullName: 'Regular User',
                    passwordHash: userHash,
                    roleId: learnerRole.id,
                    status: 'active',
                    emailVerified: true,
                },
            });

            // Ensure initial vacancies
            const vacanciesData = [
                { title: 'Senior Frontend Developer', slug: 'senior-frontend-developer', department: 'Engineering', type: 'full-time', location: 'Remote / Addis Abeba', deadline: new Date('2026-09-15'), description: 'We are looking for a Senior Frontend Developer to lead the development of our client-facing web applications using React and TypeScript.', salaryRange: '22,000 – 30,000 Birr/mo', status: 'published' },
                { title: 'Project Manager', slug: 'project-manager', department: 'Operations', type: 'full-time', location: 'Addis Abeba, Ethiopia', deadline: new Date('2026-08-30'), description: 'Experienced PM to oversee delivery of technology and consultancy projects across multiple client accounts.', salaryRange: '17,500 – 23,000 Birr/mo', status: 'published' },
                { title: 'UX/UI Designer', slug: 'ux-ui-designer', department: 'Design', type: 'full-time', location: 'Hybrid – Addis Abeba', deadline: new Date('2026-09-01'), description: 'Creative UX/UI Designer to craft elegant, user-centred experiences across our digital product portfolio.', salaryRange: '15,000 – 21,000 Birr/mo', status: 'published' },
                { title: 'Business Development Executive', slug: 'business-development-executive', department: 'Sales', type: 'full-time', location: 'Addis Abeba, Ethiopia', deadline: new Date('2026-08-20'), description: 'Drive new business opportunities across Ethiopia and East Africa in our consultancy and technology services.', salaryRange: '13,500 Birr/mo + commission', status: 'published' },
                { title: 'Training Facilitator – Digital Skills', slug: 'training-facilitator-digital-skills', department: 'Learning & Development', type: 'contract', location: 'Various / Remote', deadline: new Date('2026-09-30'), description: 'Freelance facilitator to deliver digital skills and technology training programmes to corporate clients across Ethiopia.', salaryRange: '4,500 Birr/day', status: 'draft' }
            ];
            for (const v of vacanciesData) {
                await this.vacancy.upsert({ where: { slug: v.slug }, update: {}, create: v });
            }

            // Ensure initial tenders
            const tendersData = [
                { title: 'Supply of Cloud Infrastructure Services', slug: 'supply-cloud-infrastructure', referenceNumber: 'TNR-2026-001', deadline: new Date('2026-08-25'), estimatedBudget: 500000.00, currency: 'ETB', description: 'Provision of cloud hosting, storage, and managed services.', status: 'published' as const },
                { title: 'Digital Learning Management System', slug: 'digital-lms-platform', referenceNumber: 'TNR-2026-002', deadline: new Date('2026-09-10'), estimatedBudget: 900000.00, currency: 'ETB', description: 'Procurement of an LMS platform with SCORM compliance.', status: 'published' as const },
                { title: 'Corporate Training Programme Delivery', slug: 'corporate-training-delivery', referenceNumber: 'TNR-2026-003', deadline: new Date('2026-10-01'), estimatedBudget: 90000.00, currency: 'ETB', description: 'Design and delivery of a 12-month structured training programme.', status: 'published' as const },
                { title: 'Website Redesign & Development', slug: 'website-redesign-dev', referenceNumber: 'TNR-2026-004', deadline: new Date('2026-08-31'), estimatedBudget: 70000.00, currency: 'ETB', description: 'Full redesign and rebuild of the corporate website.', status: 'draft' as const }
            ] as const;
            for (const t of tendersData) {
                await this.tender.upsert({ where: { slug: t.slug }, update: {}, create: t });
            }

            // Ensure initial audit logs if table is empty
            const auditCount = await this.auditLog.count();
            if (auditCount === 0) {
                const adminUser = await this.user.findFirst({
                    where: { role: { name: 'admin' } },
                });
                const adminId = adminUser?.id || null;

                const now = Date.now();
                const initialAudits = [
                    {
                        userId: adminId,
                        action: 'login' as const,
                        entity: 'User',
                        entityId: adminId,
                        changes: { email: adminUser?.email || 'admin@example.com', method: 'password', role: 'admin' },
                        ipAddress: '127.0.0.1',
                        createdAt: new Date(now - 1000 * 60 * 120), // 2 hours ago
                    },
                    {
                        userId: adminId,
                        action: 'create' as const,
                        entity: 'Vacancy',
                        entityId: 'vac-eng-001',
                        changes: { title: 'Senior Frontend Developer', department: 'Engineering', status: 'published' },
                        ipAddress: '127.0.0.1',
                        createdAt: new Date(now - 1000 * 60 * 90), // 1.5 hours ago
                    },
                    {
                        userId: adminId,
                        action: 'create' as const,
                        entity: 'Tender',
                        entityId: 'tnr-2026-001',
                        changes: { title: 'Supply of Cloud Infrastructure Services', estimatedBudget: 500000, status: 'published' },
                        ipAddress: '127.0.0.1',
                        createdAt: new Date(now - 1000 * 60 * 75), // 75 mins ago
                    },
                    {
                        userId: adminId,
                        action: 'update' as const,
                        entity: 'Product',
                        entityId: 'prod-001',
                        changes: { title: 'IOS Mobile app development', price: '500,000 ETB', status: 'published' },
                        ipAddress: '127.0.0.1',
                        createdAt: new Date(now - 1000 * 60 * 45), // 45 mins ago
                    },
                    {
                        userId: adminId,
                        action: 'create' as const,
                        entity: 'Service',
                        entityId: 'srv-001',
                        changes: { title: 'Digital Strategy Consulting', serviceType: 'consultancy', status: 'published' },
                        ipAddress: '127.0.0.1',
                        createdAt: new Date(now - 1000 * 60 * 30), // 30 mins ago
                    },
                    {
                        userId: adminId,
                        action: 'export' as const,
                        entity: 'Vacancy',
                        entityId: null,
                        changes: { format: 'CSV', recordCount: 5 },
                        ipAddress: '127.0.0.1',
                        createdAt: new Date(now - 1000 * 60 * 15), // 15 mins ago
                    },
                ];

                for (const log of initialAudits) {
                    await this.auditLog.create({ data: log });
                }
            }
        } catch (err) {
            this.logger.warn(`Default seed notice: ${err.message}`);
        }
    }

    async onModuleDestroy() {
        await this.$disconnect();
        this.logger.log('Database disconnected');
    }
}
