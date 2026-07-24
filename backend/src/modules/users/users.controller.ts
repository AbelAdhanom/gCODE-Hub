import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common';
import { RoleName, InviteStatus } from '@prisma/client';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { InvitesService } from './invites.service';
import { CreateInviteDto } from './dto/create-invite.dto';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
    constructor(private invitesService: InvitesService) { }

    // POST /users/invites
    @Post('invites')
    @Roles(RoleName.admin)
    createInvite(@Body() dto: CreateInviteDto, @CurrentUser() user: any) {
        return this.invitesService.create(dto, user.id, user.role.name);
    }

    // GET /users/invites?status=PENDING
    @Get('invites')
    @Roles(RoleName.admin)
    listInvites(@Query('status') status?: InviteStatus) {
        return this.invitesService.findAll(status);
    }

    // POST /users/invites/:id/resend
    @Post('invites/:id/resend')
    @Roles(RoleName.admin)
    resendInvite(@Param('id') id: string, @CurrentUser() user: any) {
        return this.invitesService.resend(id, user.id);
    }

    // DELETE /users/invites/:id
    @Delete('invites/:id')
    @Roles(RoleName.admin)
    revokeInvite(@Param('id') id: string, @CurrentUser() user: any) {
        return this.invitesService.revoke(id, user.id);
    }
}
