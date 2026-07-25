import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomBytes, createHash } from 'crypto';
import { DatabaseService } from '../../database/database.service';
import { JwtPayload } from './interfaces/jwt-payload';
import { RoleName } from '@prisma/client';
import {
    InvalidRefreshTokenException,
    RefreshTokenReuseException,
} from '../../common/errors/app.exceptions';

const REFRESH_TOKEN_EXPIRY_DAYS = 30;
const ACCESS_TOKEN_TTL = '15m';

interface TokenMeta {
    ipAddress?: string;
    userAgent?: string;
}

@Injectable()
export class TokenService {
    constructor(
        private jwtService: JwtService,
        private db: DatabaseService,
    ) { }

    private hashToken(raw: string): string {
        return createHash('sha256').update(raw).digest('hex');
    }

    signAccessToken(userId: string, email: string, role: RoleName): string {
        const payload: JwtPayload = { sub: userId, email, role };
        return this.jwtService.sign(payload, { expiresIn: ACCESS_TOKEN_TTL });
    }

    async issueRefreshToken(userId: string, meta?: TokenMeta): Promise<string> {
        const raw = randomBytes(40).toString('hex');
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);

        await this.db.refreshToken.create({
            data: {
                userId,
                tokenHash: this.hashToken(raw),
                expiresAt,
                ipAddress: meta?.ipAddress,
                userAgent: meta?.userAgent,
            },
        });

        return raw;
    }

    async rotateRefreshToken(rawToken: string, meta?: TokenMeta): Promise<{ accessToken: string; refreshToken: string; userId: string }> {
        const tokenHash = this.hashToken(rawToken);
        const existing = await this.db.refreshToken.findFirst({
            where: { tokenHash },
            include: { user: { include: { role: true } } },
        });

        if (!existing) throw new InvalidRefreshTokenException();

        // Reuse detection: token already revoked → revoke entire family
        if (existing.revokedAt) {
            await this.db.refreshToken.updateMany({
                where: { userId: existing.userId, revokedAt: null },
                data: { revokedAt: new Date() },
            });
            throw new RefreshTokenReuseException();
        }

        if (existing.expiresAt < new Date()) throw new InvalidRefreshTokenException();

        // Issue new pair
        const newRaw = randomBytes(40).toString('hex');
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);

        const newToken = await this.db.refreshToken.create({
            data: {
                userId: existing.userId,
                tokenHash: this.hashToken(newRaw),
                expiresAt,
                ipAddress: meta?.ipAddress,
                userAgent: meta?.userAgent,
            },
        });

        // Revoke old, point to new
        await this.db.refreshToken.update({
            where: { id: existing.id },
            data: { revokedAt: new Date(), replacedByTokenId: newToken.id },
        });

        const accessToken = this.signAccessToken(
            existing.userId,
            existing.user.email,
            existing.user.role.name,
        );

        return { accessToken, refreshToken: newRaw, userId: existing.userId };
    }

    async revokeRefreshToken(rawToken: string): Promise<void> {
        const tokenHash = this.hashToken(rawToken);
        await this.db.refreshToken.updateMany({
            where: { tokenHash, revokedAt: null },
            data: { revokedAt: new Date() },
        });
    }

    async revokeAllRefreshTokens(userId: string): Promise<void> {
        await this.db.refreshToken.updateMany({
            where: { userId, revokedAt: null },
            data: { revokedAt: new Date() },
        });
    }
}
