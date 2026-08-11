import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { TokenService } from './token.service';
import { UsersModule } from '../users/users.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { JwtStrategy } from '../../common/strategies/jwt.strategy';
import { LocalStrategy } from '../../common/strategies/local.strategy';
import { env } from '../../config/env.config';

@Module({
    imports: [
        PassportModule,
        JwtModule.register({
            secret: env.jwtSecret,
            signOptions: { expiresIn: env.jwtAccessExpiresIn as any },
        }),
        UsersModule,
        AuditLogsModule,
    ],
    controllers: [AuthController],
    providers: [AuthService, TokenService, JwtStrategy, LocalStrategy],
    exports: [AuthService, TokenService],
})
export class AuthModule { }
