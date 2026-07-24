import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AcceptInviteDto } from './dto/accept-invite.dto';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    // GET /auth/invites/:token — validate token before showing set-password form
    @Get('invites/:token')
    getInvite(@Param('token') token: string) {
        return this.authService.getInviteByToken(token);
    }

    // POST /auth/invites/:token/accept — invitee sets password and activates account
    @Post('invites/:token/accept')
    acceptInvite(@Param('token') token: string, @Body() dto: AcceptInviteDto) {
        return this.authService.acceptInvite(token, dto);
    }
}
