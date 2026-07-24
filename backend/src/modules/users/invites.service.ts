import { Injectable } from '@nestjs/common';
import { randomBytes, createHash } from 'crypto';
import { InviteStatus, RoleName } from '@prisma/client';
import { DatabaseService } from '../../database/database.service';
import { NotificationsService } from '../notifications/notifications.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { RolesService } from '../roles/roles.service';
import {
    EmailAlreadyExistsException,
    InsufficientPrivilegeException,
    InviteNotFoundException,
    InviteNotActiveException,
} from '../../common/errors/app.exceptions';
import { CreateInviteDto } from './dto/create-invite.dto';

const INVITE_EXPIRY_DAYS = 7;

@Injectable()
export class InvitesService {
    constructor(
        private db: DatabaseService,
        private notifications: NotificationsService,
        private auditLogs: AuditLogsService,
        private rolesService: RolesService,
    ) { }

    private hashToken(raw: string): string {
        return createHash('sha256').update(raw).digest('hex');
    }

    private generateToken(): string {
        return randomBytes(32).toString('hex');
    }

    private expiresAt(): Date {
        const d = new Date();
        d.setDate(d.getDate() + INVITE_EXPIRY_DAYS);
        return d;
    }

    async create(dto: CreateInviteDto, actorId: string, actorRole: RoleName) {
        // 1. Validate role exists
        const role = await this.rolesService.findById(dto.roleId);

        // 2. Privilege check: only admin can assign admin
        if (role.name === RoleName.admin && actorRole !== RoleName.admin) {
            throw new InsufficientPrivilegeException();
        }

        // 3. Reject if pending invite or active user already exists
        const [existingInvite, existingUser] = await Promise.all([
            this.db.invite.findFirst({
                where: { email: dto.email, status: InviteStatus.PENDING },
            }),
            this.db.user.findUnique({ where: { email: dto.email } }),
        ]);

        if (existingInvite ?? existingUser) throw new EmailAlreadyExistsException();

        // 4. Create invite with hashed token
        const rawToken = this.generateToken();
        const invite = await this.db.invite.create({
            data: {
                email: dto.email,
                fullName: dto.fullName,
                roleId: dto.roleId,
                branchId: dto.branchId,
                invitedById: actorId,
                tokenHash: this.hashToken(rawToken),
                status: InviteStatus.PENDING,
                expiresAt: this.expiresAt(),
            },
        });

        // 5. Send email (stub)
        await this.notifications.sendInviteEmail(dto.email, dto.fullName, rawToken);

        // 6. Audit log
        await this.auditLogs.record({
            actorId,
            action: 'create',
            entity: 'invite',
            entityId: invite.id,
            changes: { email: dto.email, roleId: dto.roleId },
        });

        return {
            id: invite.id,
            email: invite.email,
            status: invite.status,
            expiresAt: invite.expiresAt,
        };
    }

    async findAll(status?: InviteStatus) {
        return this.db.invite.findMany({
            where: status ? { status } : undefined,
            include: { role: true, branch: true, invitedBy: { select: { id: true, email: true, fullName: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }

    async resend(id: string, actorId: string) {
        const invite = await this.db.invite.findUnique({ where: { id } });
        if (!invite) throw new InviteNotFoundException();
        if (invite.status !== InviteStatus.PENDING && invite.status !== InviteStatus.EXPIRED) {
            throw new InviteNotActiveException();
        }

        const rawToken = this.generateToken();
        const updated = await this.db.invite.update({
            where: { id },
            data: {
                tokenHash: this.hashToken(rawToken),
                status: InviteStatus.PENDING,
                expiresAt: this.expiresAt(),
            },
        });

        await this.notifications.sendInviteEmail(invite.email, invite.fullName, rawToken);
        await this.auditLogs.record({ actorId, action: 'update', entity: 'invite', entityId: id });

        return { id: updated.id, email: updated.email, status: updated.status, expiresAt: updated.expiresAt };
    }

    async revoke(id: string, actorId: string) {
        const invite = await this.db.invite.findUnique({ where: { id } });
        if (!invite) throw new InviteNotFoundException();
        if (invite.status !== InviteStatus.PENDING) throw new InviteNotActiveException();

        await this.db.invite.update({ where: { id }, data: { status: InviteStatus.REVOKED } });
        await this.auditLogs.record({ actorId, action: 'delete', entity: 'invite', entityId: id });
    }

    async validateToken(rawToken: string) {
        const tokenHash = this.hashToken(rawToken);
        const invite = await this.db.invite.findFirst({ where: { tokenHash }, include: { role: true } });

        if (!invite) throw new InviteNotFoundException();

        // Lazily expire
        if (invite.status === InviteStatus.PENDING && invite.expiresAt < new Date()) {
            await this.db.invite.update({ where: { id: invite.id }, data: { status: InviteStatus.EXPIRED } });
            throw new InviteNotActiveException();
        }

        if (invite.status !== InviteStatus.PENDING) throw new InviteNotActiveException();

        return invite;
    }
}
