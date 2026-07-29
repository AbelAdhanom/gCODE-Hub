import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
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
import { UsersService } from './users.service';
import { CreateInviteDto } from './dto/create-invite.dto';
import { QueryUsersDto } from './dto/query-users.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';

@Controller('admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleName.admin)
export class UsersController {
    constructor(
        private invitesService: InvitesService,
        private usersService: UsersService,
    ) {}

    // ── User management ────────────────────────────────────────────────────

    // GET /api/v1/admin/users?role=learner&status=active&search=abel&page=1&limit=20
    @Get()
    findAll(@Query() query: QueryUsersDto) {
        return this.usersService.findAll(query);
    }

    // GET /api/v1/admin/users/:id
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.usersService.findById(id);
    }

    // PATCH /api/v1/admin/users/:id/status
    @Patch(':id/status')
    updateStatus(
        @Param('id') id: string,
        @Body() dto: UpdateUserStatusDto,
        @CurrentUser() actor: any,
    ) {
        return this.usersService.updateStatus(id, dto, actor.id);
    }

    // ── Invite management ──────────────────────────────────────────────────

    // POST /api/v1/admin/users/invites
    @Post('invites')
    createInvite(@Body() dto: CreateInviteDto, @CurrentUser() user: any) {
        return this.invitesService.create(dto, user.id, user.role.name);
    }

    // GET /api/v1/admin/users/invites?status=PENDING
    @Get('invites')
    listInvites(@Query('status') status?: InviteStatus) {
        return this.invitesService.findAll(status);
    }

    // POST /api/v1/admin/users/invites/:id/resend
    @Post('invites/:id/resend')
    resendInvite(@Param('id') id: string, @CurrentUser() user: any) {
        return this.invitesService.resend(id, user.id);
    }

    // DELETE /api/v1/admin/users/invites/:id
    @Delete('invites/:id')
    revokeInvite(@Param('id') id: string, @CurrentUser() user: any) {
        return this.invitesService.revoke(id, user.id);
    }
}
