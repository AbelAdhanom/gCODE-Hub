import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module';
import { ProfilesModule } from './modules/profiles/profiles.module';

@Module({
    imports: [
        ThrottlerModule.forRoot([{ ttl: 60000, limit: 10 }]),
        DatabaseModule,
        AuthModule,
        UsersModule,
        RolesModule,
        NotificationsModule,
        AuditLogsModule,
        ProfilesModule,
    ],
})
export class AppModule { }
