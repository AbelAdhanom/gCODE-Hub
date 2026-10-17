import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  InternalServerErrorException,
  ServiceUnavailableException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { EmailService } from '../notifications/email.service';
import { createHash, randomBytes } from 'crypto';
import { UpdateAdminCredentialsDto } from './dto/update-admin-credentials.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
  ) {}

  // ─── Register ───────────────────────────────────────────────
  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();

    // Check for existing user
    const existing = await this.db.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('An account with this email already exists.');
    }

    // Get or create the default "learner" role
    let role = await this.db.role.findUnique({ where: { name: 'learner' } });
    if (!role) {
      // Seed the role if it doesn't exist
      role = await this.db.role.create({
        data: { name: 'learner', description: 'Default learner role' },
      });
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    try {
      const user = await this.db.user.create({
        data: {
          email,
          passwordHash,
          fullName: dto.name.trim(),
          roleId: role.id,
          status: 'active',
          emailVerified: true, // Skip email verification for now
        },
        select: {
          id: true,
          email: true,
          fullName: true,
          role: { select: { name: true } },
        },
      });

      const token = this.signToken(user);
      return { user: this.formatUser(user), token };
    } catch (err) {
      throw new InternalServerErrorException('Could not create account. Please try again.');
    }
  }

  // ─── Login ──────────────────────────────────────────────────
  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();

    const user = await this.db.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        fullName: true,
        passwordHash: true,
        status: true,
        role: { select: { name: true } },
      },
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    if (user.status === 'suspended' || user.status === 'banned') {
      throw new UnauthorizedException('Your account has been suspended. Please contact support.');
    }

    const passwordMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    // Update last login time
    await this.db.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), failedLoginAttempts: 0 },
    });

    const token = this.signToken(user);
    return { user: this.formatUser(user), token };
  }

  async loginWithGoogle(credential: string) {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!clientId) {
      throw new ServiceUnavailableException('Google sign-in is not configured yet.');
    }

    let googleProfile: {
      aud?: string;
      email?: string;
      email_verified?: boolean | string;
      exp?: string;
      name?: string;
    };
    try {
      const response = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
        { signal: AbortSignal.timeout(5000) },
      );
      if (!response.ok) throw new Error('Google token verification failed');
      googleProfile = await response.json();
    } catch {
      throw new UnauthorizedException('Google sign-in could not be verified. Please try again.');
    }

    if (
      googleProfile.aud !== clientId ||
      !googleProfile.email ||
      String(googleProfile.email_verified) !== 'true' ||
      !googleProfile.exp ||
      Number(googleProfile.exp) * 1000 <= Date.now()
    ) {
      throw new UnauthorizedException('Google sign-in could not be verified.');
    }

    let user = await this.db.user.findUnique({
      where: { email: googleProfile.email.trim().toLowerCase() },
      select: {
        id: true,
        email: true,
        fullName: true,
        status: true,
        role: { select: { name: true } },
      },
    });

    if (!user) {
      const learnerRole = await this.db.role.findUnique({ where: { name: 'learner' } });
      if (!learnerRole) {
        throw new InternalServerErrorException('Google sign-in is temporarily unavailable.');
      }
      user = await this.db.user.create({
        data: {
          email: googleProfile.email.trim().toLowerCase(),
          fullName: googleProfile.name?.trim() || googleProfile.email.split('@')[0],
          roleId: learnerRole.id,
          status: 'active',
          emailVerified: true,
        },
        select: {
          id: true,
          email: true,
          fullName: true,
          status: true,
          role: { select: { name: true } },
        },
      });
    }

    if (user.status !== 'active') {
      throw new UnauthorizedException('This account is not active.');
    }

    await this.db.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), failedLoginAttempts: 0 },
    });

    return { user: this.formatUser(user), token: this.signToken(user) };
  }

  async forgotPassword(emailAddress: string, portal: 'admin' | 'public' = 'public') {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.SMTP_FROM) {
      throw new ServiceUnavailableException('Password reset email is not configured. Configure the SMTP settings first.');
    }

    const email = emailAddress.trim().toLowerCase();
    const user = await this.db.user.findUnique({
      where: { email },
      select: { id: true, email: true },
    });

    if (!user) {
      return { message: 'If an account exists for that email, a password reset link will be sent.' };
    }

    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    const resetToken = await this.db.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });
    const appUrl = portal === 'admin'
      ? process.env.ADMIN_APP_URL || 'http://localhost:5174'
      : process.env.PUBLIC_APP_URL || 'http://localhost:5173';
    const resetUrl = `${appUrl.replace(/\/+$/, '')}/reset-password?token=${encodeURIComponent(rawToken)}`;

    try {
      await this.emailService.sendPasswordResetEmail(user.email, resetUrl);
    } catch (error) {
      await this.db.passwordResetToken.delete({ where: { id: resetToken.id } });
      throw new ServiceUnavailableException(
        error instanceof Error ? error.message : 'Could not send password reset email.',
      );
    }

    return { message: 'If an account exists for that email, a password reset link will be sent.' };
  }

  async resetPassword(rawToken: string, newPassword: string) {
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    const resetToken = await this.db.passwordResetToken.findFirst({
      where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
      select: { id: true, userId: true },
    });

    if (!resetToken) {
      throw new UnauthorizedException('This password reset link is invalid or has expired.');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await this.db.$transaction([
      this.db.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash, failedLoginAttempts: 0, lockedUntil: null },
      }),
      this.db.passwordResetToken.updateMany({
        where: { userId: resetToken.userId, usedAt: null },
        data: { usedAt: new Date() },
      }),
    ]);

    return { message: 'Password reset successfully. You can now sign in.' };
  }

  async updateAdminCredentials(userId: string, dto: UpdateAdminCredentialsDto) {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        passwordHash: true,
        status: true,
        role: { select: { name: true } },
      },
    });

    if (!user || user.status !== 'active' || !['admin', 'staff'].includes(user.role.name)) {
      throw new UnauthorizedException('Administrator access required.');
    }
    if (dto.name === undefined && dto.email === undefined && dto.password === undefined) {
      throw new BadRequestException('Provide a profile field or a new password.');
    }

    const data: {
      fullName?: string;
      email?: string;
      passwordHash?: string;
    } = {};

    if (dto.name !== undefined) data.fullName = dto.name.trim();
    if (dto.email !== undefined) {
      const email = dto.email.trim().toLowerCase();
      const existingUser = await this.db.user.findUnique({
        where: { email },
        select: { id: true },
      });
      if (existingUser && existingUser.id !== user.id) {
        throw new ConflictException('An account with this email already exists.');
      }
      data.email = email;
    }

    if (dto.password !== undefined) {
      if (!dto.currentPassword || !user.passwordHash) {
        throw new UnauthorizedException('Enter your current password to change it.');
      }
      if (!(await bcrypt.compare(dto.currentPassword, user.passwordHash))) {
        throw new UnauthorizedException('Current password is incorrect.');
      }
      data.passwordHash = await bcrypt.hash(dto.password, 12);
    }

    const updatedUser = await this.db.user.update({
      where: { id: user.id },
      data,
      select: {
        id: true,
        email: true,
        fullName: true,
        role: { select: { name: true } },
      },
    });

    return { user: this.formatUser(updatedUser) };
  }

  // ─── Get Current User ────────────────────────────────────────
  async getMe(userId: string) {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        status: true,
        role: { select: { name: true } },
        profile: {
          select: {
            firstName: true,
            lastName: true,
            phone: true,
            bio: true,
            avatarUrl: true,
          },
        },
      },
    });

    if (!user) throw new UnauthorizedException('User not found.');
    return this.formatUser(user);
  }

  // ─── Helpers ─────────────────────────────────────────────────
  private signToken(user: any): string {
    return this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role?.name || 'learner',
    });
  }

  private formatUser(user: any) {
    return {
      id: user.id,
      email: user.email,
      name: user.fullName || user.email,
      role: user.role?.name || 'learner',
      profile: user.profile || null,
    };
  }
}
