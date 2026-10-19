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
import { createHash, randomBytes, randomInt } from 'crypto';
import { UpdateAdminCredentialsDto } from './dto/update-admin-credentials.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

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

    try {
      await this.db.auditLog.create({
        data: {
          userId: user.id,
          action: 'login',
          entity: 'User',
          entityId: user.id,
          changes: { email: user.email, role: user.role?.name, method: 'password' },
        },
      });
    } catch {}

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

    try {
      await this.db.auditLog.create({
        data: {
          userId: user.id,
          action: 'login',
          entity: 'User',
          entityId: user.id,
          changes: { email: user.email, role: user.role?.name, method: 'google' },
        },
      });
    } catch {}

    return { user: this.formatUser(user), token: this.signToken(user) };
  }

  async forgotPassword(emailAddress: string, portal: 'admin' | 'public' = 'public') {
    const isDev = process.env.NODE_ENV !== 'production';
    const isSmtpConfigured = Boolean(
      process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.SMTP_FROM &&
      process.env.SMTP_HOST !== 'localhost'
    );

    if (!isSmtpConfigured && !isDev) {
      throw new ServiceUnavailableException('Password reset email is not configured. Configure the SMTP settings first.');
    }

    const email = emailAddress.trim().toLowerCase();
    const user = await this.db.user.findUnique({
      where: { email },
      select: { id: true, email: true },
    });

    if (!user) {
      return { message: 'If an account exists for that email, a 6-digit verification code has been sent.' };
    }

    // Generate secure 6-digit numeric OTP (100000 - 999999)
    const otp = randomInt(100000, 1000000).toString();
    const tokenHash = createHash('sha256').update(`${user.id}:${otp}`).digest('hex');

    // Invalidate existing unused tokens for this user
    await this.db.passwordResetToken.deleteMany({
      where: { userId: user.id },
    });

    const resetToken = await this.db.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
      },
    });

    try {
      await this.emailService.sendPasswordResetOtpEmail(user.email, otp);
    } catch (error) {
      await this.db.passwordResetToken.delete({ where: { id: resetToken.id } });
      throw new ServiceUnavailableException(
        error instanceof Error ? error.message : 'Could not send verification email.',
      );
    }

    return { message: 'If an account exists for that email, a 6-digit verification code has been sent.' };
  }

  async verifyOtp(emailAddress: string, otp: string) {
    const email = emailAddress?.trim().toLowerCase();
    if (!email || !otp) {
      throw new BadRequestException('Email and 6-digit verification code are required.');
    }

    const user = await this.db.user.findUnique({
      where: { email },
      select: { id: true, email: true },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or verification code.');
    }

    const tokenHash = createHash('sha256').update(`${user.id}:${otp.trim()}`).digest('hex');
    const existingResetToken = await this.db.passwordResetToken.findFirst({
      where: {
        userId: user.id,
        tokenHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      select: { id: true, userId: true },
    });

    if (!existingResetToken) {
      throw new UnauthorizedException('Invalid or expired 6-digit verification code.');
    }

    // Generate a secure single-use reset token for the password reset form
    const resetToken = randomBytes(32).toString('hex');
    const newTokenHash = createHash('sha256').update(resetToken).digest('hex');

    await this.db.passwordResetToken.update({
      where: { id: existingResetToken.id },
      data: {
        tokenHash: newTokenHash,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 mins to set password
      },
    });

    return {
      success: true,
      message: 'Verification code confirmed. You may now reset your password.',
      resetToken,
      email: user.email,
    };
  }

  async resetPassword(
    tokenOrDto: string | ResetPasswordDto,
    optionalPassword?: string,
  ) {
    let email: string | undefined;
    let otp: string | undefined;
    let token: string | undefined;
    let newPassword = '';

    if (typeof tokenOrDto === 'string') {
      token = tokenOrDto;
      newPassword = optionalPassword || '';
    } else {
      email = tokenOrDto.email;
      otp = tokenOrDto.otp;
      token = tokenOrDto.token;
      newPassword = tokenOrDto.password;
    }

    if (!newPassword) {
      throw new BadRequestException('A new password is required.');
    }

    let resetToken: { id: string; userId: string } | null = null;

    if (otp && email) {
      const normalizedEmail = email.trim().toLowerCase();
      const user = await this.db.user.findUnique({
        where: { email: normalizedEmail },
        select: { id: true },
      });

      if (!user) {
        throw new UnauthorizedException('Invalid email or verification code.');
      }

      const tokenHash = createHash('sha256').update(`${user.id}:${otp.trim()}`).digest('hex');
      resetToken = await this.db.passwordResetToken.findFirst({
        where: {
          userId: user.id,
          tokenHash,
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
        select: { id: true, userId: true },
      });

      if (!resetToken) {
        throw new UnauthorizedException('Invalid or expired 6-digit verification code.');
      }
    } else if (token) {
      const tokenHash = createHash('sha256').update(token).digest('hex');
      resetToken = await this.db.passwordResetToken.findFirst({
        where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
        select: { id: true, userId: true },
      });

      if (!resetToken) {
        throw new UnauthorizedException('This password reset link is invalid or has expired.');
      }
    } else {
      throw new BadRequestException('Provide either your email and 6-digit verification code, or a reset token.');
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
