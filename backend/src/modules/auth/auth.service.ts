import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { InviteStatus, UserStatus } from '@prisma/client';
import { DatabaseService } from '../../database/database.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { InvitesService } from '../users/invites.service';
import { TokenService } from './token.service';
import { AcceptInviteDto } from './dto/accept-invite.dto';
import {
    InvalidCredentialsException,
    AccountNotActiveException,
} from '../../common/errors/app.exceptions';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class AuthService {
    constructor(
        private db: DatabaseService,
        private tokenService: TokenService,
        private invitesService: InvitesService,
        private auditLogs: AuditLogsService,
    ) { }

    // ─── Called by LocalStrategy ────────────────────────────────────────────
    async validateUser(email: string, password: string) {
        const user = await this.db.user.findUnique({
            where: { email },
            include: { role: true },
        });

        // Always run bcrypt compare to prevent timing-based user enumeration
        const dummyHash = '$2b$12$invalidhashfortimingnormalization000000000000000000000000';
        const hash = user?.passwordHash ?? dummyHash;
        const valid = await bcrypt.compare(password, hash);

        if (!user || !valid) throw new InvalidCredentialsException();
        if (user.status !== UserStatus.active) throw new AccountNotActiveException(user.status);

        return user;
    }

    // ─── Login ───────────────────────────────────────────────────────────────
    async login(user: any, meta?: { ipAddress?: string; userAgent?: string }) {
        const accessToken = this.tokenService.signAccessToken(user.id, user.email, user.role.name);
        const refreshToken = await this.tokenService.issueRefreshToken(user.id, meta);

        await this.auditLogs.record({
            actorId: user.id,
            action: 'login',
            entity: 'user',
            entityId: user.id,
            ipAddress: meta?.ipAddress,
        });

        return {
            accessToken,
            refreshToken,
            expiresIn: 900, // 15 min in seconds
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                role: user.role.name,
            },
        };
    }

    // ─── Refresh ─────────────────────────────────────────────────────────────
    async refresh(rawToken: string, meta?: { ipAddress?: string; userAgent?: string }) {
        const result = await this.tokenService.rotateRefreshToken(rawToken, meta);
        return {
            accessToken: result.accessToken,
            refreshToken: result.refreshToken,
            expiresIn: 900,
        };
    }

    // ─── Logout ──────────────────────────────────────────────────────────────
    async logout(rawToken: string): Promise<void> {
        await this.tokenService.revokeRefreshToken(rawToken);
    }

    async logoutAll(userId: string): Promise<void> {
        await this.tokenService.revokeAllRefreshTokens(userId);
    }

    // ─── Invite acceptance ───────────────────────────────────────────────────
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
        });

        const accessToken = this.tokenService.signAccessToken(user.id, user.email, invite.role.name);

        return { id: user.id, email: user.email, status: user.status, accessToken };
    }
}
