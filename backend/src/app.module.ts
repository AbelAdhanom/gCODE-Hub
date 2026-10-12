import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
// Basic controllers
import { AppController } from './app.controller';
import { AppService } from './app.service';
// Public API endpoints
import { PublicController } from './controllers/public.controller';
// Modules
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';
import { ServicesModule } from './services/services.module';
import { SearchModule } from './search/search.module';
import { VacanciesModule } from './vacancies/vacancies.module';
import { ApplicantsModule } from './applicants/applicants.module';
import { NotificationsModule } from './notifications/notifications.module';
import { TendersModule } from './tenders/tenders.module';
import { CoursesModule } from './courses/courses.module';
import { LmsModule } from './lms/lms.module';
import { CategoriesModule } from './categories/categories.module';
import { ContentModule } from './content/content.module';
import { ConsultationsModule } from './consultations/consultations.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { FaqsModule } from './faqs/faqs.module';
import { CommunicationsModule } from './communications/communications.module';
import { PartnershipsModule } from './partnerships/partnerships.module';

@Module({
    imports: [
        ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
        DatabaseModule,
        AuthModule,
        ProductsModule,
        ServicesModule,
        SearchModule,
        VacanciesModule,
        ApplicantsModule,
        NotificationsModule,
        TendersModule,
        CoursesModule,
        LmsModule,
        CategoriesModule,
        ContentModule,
        ConsultationsModule,
        AnalyticsModule,
        AuditLogsModule,
        FaqsModule,
        CommunicationsModule,
        PartnershipsModule,
    ],
    controllers: [AppController, PublicController],
    providers: [AppService],
})
export class AppModule {}

