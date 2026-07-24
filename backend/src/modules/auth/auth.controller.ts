import {
    Body,
    Controller,
    Get,
    HttpCode,
    Param,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { AcceptInviteDto } from './dto/accept-invite.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { LocalAuthGuard } from '../../common/guards/local-auth.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    // POST /auth/login
    @UseGuards(LocalAuthGuard)
    @Post('login')
    @HttpCode(200)
    login(@Req() req: any) {
        return this.authService.login(req.user, {
            ipAddress: req.ip,
            userAgent: req.headers['user-agent'],
        });
    }

    // POST /auth/refresh
    @Post('refresh')
    @HttpCode(200)
    refresh(@Body() dto: RefreshTokenDto, @Req() req: any) {
        return this.authService.refresh(dto.refreshToken, {
            ipAddress: req.ip,
            userAgent: req.headers['user-agent'],
        });
    }

    // POST /auth/logout
    @UseGuards(JwtAuthGuard)
    @Post('logout')
    @HttpCode(204)
    logout(@Body() dto: RefreshTokenDto) {
        return this.authService.logout(dto.refreshToken);
    }

    // POST /auth/logout-all
    @UseGuards(JwtAuthGuard)
    @Post('logout-all')
    @HttpCode(204)
    logoutAll(@CurrentUser() user: any) {
        return this.authService.logoutAll(user.id);
    }

    // GET /auth/me
    @UseGuards(JwtAuthGuard)
    @Get('me')
    me(@CurrentUser() user: any) {
        return {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            role: user.role.name,
            status: user.status,
        };
    }

    // GET /auth/invites/:token
    @Get('invites/:token')
    getInvite(@Param('token') token: string) {
        return this.authService.getInviteByToken(token);
    }

    // POST /auth/invites/:token/accept
    @Post('invites/:token/accept')
    acceptInvite(@Param('token') token: string, @Body() dto: AcceptInviteDto) {
        return this.authService.acceptInvite(token, dto);
    }
}
