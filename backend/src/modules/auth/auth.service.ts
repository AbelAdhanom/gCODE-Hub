import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { InviteStatus, UserStatus } from '@prisma/client';
import { DatabaseService } from '../../database/database.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { InvitesService } from '../users/invites.service';
import { AcceptInviteDto } from './dto/accept-invite.dto';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class AuthService {
    constructor(
        private db: DatabaseService,
        private jwtService: JwtService,
        private invitesService: InvitesService,
        private auditLogs: AuditLogsService,
    ) { }

    async getInviteByToken(rawToken: string) {
        const invite = await this.invitesService.validateToken(rawToken);
        return {
            email: invite.email,
            fullName: invite.fullName,
            role: invite.role.name,
            expiresAt: invite.expiresAt,
        };
    }

    async acceptInvite(rawToken: string, dto: AcceptInviteDto) {
        const invite = await this.invitesService.validateToken(rawToken);

        const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

        // Atomic: create user + mark invite accepted in one transaction
        const user = await this.db.$transaction(async (tx) => {
            const newUser = await tx.user.create({
                data: {
                    email: invite.email,
                    fullName: invite.fullName,
                    passwordHash,
                    roleId: invite.roleId,
                    branchId: invite.branchId,
                    status: UserStatus.active,
                    emailVerified: true,
                },
            });

            await tx.invite.update({
                where: { id: invite.id },
                data: { status: InviteStatus.ACCEPTED, acceptedAt: new Date() },
            });

            return newUser;
        });

        await this.auditLogs.record({
            actorId: user.id,
            action: 'create',
            entity: 'user',
            entityId: user.id,
            changes: { email: user.email, status: user.status },
        });

        const token = this.jwtService.sign({ sub: user.id, email: user.email });

        return {
            id: user.id,
            email: user.email,
            status: user.status,
            accessToken: token,
        };
    }
}
