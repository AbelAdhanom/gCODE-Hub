import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    // Development mode: bypass JWT auth for admin routes
    if (process.env.NODE_ENV === 'development') {
      const request = context.switchToHttp().getRequest();
      const authHeader = request.headers.authorization;

      // Check if using mock token (with or without Bearer prefix)
      if (authHeader && (authHeader.includes('mock-admin-token') || authHeader === 'mock-admin-token-dev')) {
        request.user = {
          userId: 'mock-admin-id',
          email: 'admin@gcode.com.et',
          role: 'admin',
        };
        return true;
      }
    }

    return super.canActivate(context);
  }

  handleRequest(err, user, info) {
    // Allow request in development mode if user is set
    if (process.env.NODE_ENV === 'development' && user) {
      return user;
    }

    if (err || !user) {
      throw err || new UnauthorizedException();
    }
    return user;
  }
}
