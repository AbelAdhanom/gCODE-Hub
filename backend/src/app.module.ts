import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from './database/database.module';
// Auth & user management
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module';
import { ProfilesModule } from './modules/profiles/profiles.module';
// Public site
import { CmsModule } from './modules/cms/cms.module';
import { BranchesModule } from './modules/branches/branches.module';
import { CoursesModule } from './modules/courses/courses.module';
import { ServicesModule } from './modules/services/services.module';
import { ConsultancyModule } from './modules/consultancy/consultancy.module';
import { CommunicationModule } from './modules/communication/communication.module';
// Products & Service Offerings
import { ProductsModule } from './modules/products/products.module';
import { ServiceOfferingsModule } from './modules/service-offerings/service-offerings.module';
import { CategoriesModule } from './modules/categories/categories.module';
// Jobs & Vacancy
import { JobsModule } from './modules/jobs/jobs.module';
// Tenders
import { TendersModule } from './modules/tenders/tenders.module';
// Admin
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { SettingsModule } from './modules/settings/settings.module';

@Module({
    imports: [
        ThrottlerModule.forRoot([{ ttl: 60000, limit: 10 }]),
        DatabaseModule,
        // Auth & user management
        AuthModule,
        UsersModule,
        RolesModule,
        NotificationsModule,
        AuditLogsModule,
        ProfilesModule,
        // Public site
        CmsModule,
        BranchesModule,
        CoursesModule,
        ServicesModule,
        ConsultancyModule,
        CommunicationModule,
        // Products & Service Offerings
        ProductsModule,
        ServiceOfferingsModule,
        CategoriesModule,
        // Jobs & Vacancy
        JobsModule,
        // Tenders
        TendersModule,
        // Admin
        AnalyticsModule,
        SettingsModule,
    ],
})
export class AppModule {}
