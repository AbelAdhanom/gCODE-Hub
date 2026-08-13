import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly jwtService: JwtService,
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
