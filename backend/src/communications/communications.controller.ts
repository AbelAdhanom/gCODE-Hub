import { Controller, Get, Post, Body, Patch, Param, UseGuards, Request } from '@nestjs/common';
import { CommunicationsService } from './communications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@Controller('v1/public/communications')
export class PublicCommunicationsController {
  constructor(private readonly commsService: CommunicationsService) {}

  @Post()
  // Optional auth: User might be logged in or anonymous (anonymous if we use a different guard or allow Request to be empty)
  // For now we assume if they send auth token it works, else user is null.
  // Actually, we can use an optional JwtAuthGuard, or just extract user manually if present, or assume the frontend sends anonymous requests for public.
  // We'll create it without guard to allow anonymous contact us, but we'll try to extract user id if possible.
  async create(@Request() req: any, @Body() body: any) {
    let userId = null;
    if (req.user && (req.user.userId || req.user.id)) {
      userId = req.user.userId || req.user.id;
    }
    return this.commsService.createTicket(userId, body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-tickets')
  findMyTickets(@Request() req: any) {
    return this.commsService.findAllUser(req.user?.userId || req.user?.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-tickets/:id')
  findOneTicket(@Param('id') id: string, @Request() req: any) {
    return this.commsService.findOneUser(id, req.user?.userId || req.user?.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('my-tickets/:id/reply')
  replyTicket(@Param('id') id: string, @Request() req: any, @Body() body: { message: string }) {
    return this.commsService.replyUser(id, req.user?.userId || req.user?.id, body.message);
  }
}

@Controller('v1/admin/communications')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminCommunicationsController {
  constructor(private readonly commsService: CommunicationsService) {}

  @Get()
  findAll() {
    return this.commsService.findAllAdmin();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.commsService.findOneAdmin(id);
  }

  @Post(':id/reply')
  reply(@Param('id') id: string, @Request() req: any, @Body() body: { message: string }) {
    return this.commsService.replyAdmin(id, req.user?.userId || req.user?.id, body.message);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.commsService.updateStatus(id, body.status);
  }
}
