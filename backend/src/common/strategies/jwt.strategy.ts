import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { DatabaseService } from '../../database/database.service';
import { JwtPayload } from '../../modules/auth/interfaces/jwt-payload';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private db: DatabaseService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: process.env.JWT_SECRET ?? 'dev-secret-change-in-production',
        });
    }

    async validate(payload: JwtPayload) {
        const user = await this.db.user.findUnique({
            where: { id: payload.sub },
            include: { role: true },
        });
        if (!user) throw new UnauthorizedException();
        return user;
    }
}
