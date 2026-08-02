import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UsersRepository } from './users.repository';
import { InvitesService } from './invites.service';
import { RolesModule } from '../roles/roles.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
    imports: [RolesModule, NotificationsModule, AuditLogsModule],
    controllers: [UsersController],
    providers: [UsersService, UsersRepository, InvitesService],
    exports: [InvitesService, UsersService],
})
export class UsersModule {}
