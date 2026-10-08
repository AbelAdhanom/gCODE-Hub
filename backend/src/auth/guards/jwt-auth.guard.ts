import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    const isDev = !process.env.NODE_ENV || process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'dev';
    if (isDev) {
      const request = context.switchToHttp().getRequest();
      const authHeader = request.headers.authorization || '';

      // Only explicit mock tokens are accepted in development. A normal Bearer
      // token must be validated by Passport so it represents the authenticated user.
      if (authHeader.startsWith('mock') || authHeader.startsWith('dev')) {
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
    const isDev = !process.env.NODE_ENV || process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'dev';
    if (isDev && user) {
      return user;
    }

    if (err || !user) {
      throw err || new UnauthorizedException();
    }
    return user;
  }
}
