import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { CommunicationsService } from './communications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@Controller('v1/public/communications')
export class PublicCommunicationsController {
  constructor(private readonly commsService: CommunicationsService) {}

  @Post()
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

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.commsService.removeAdmin(id);
  }

  @Post('bulk-delete')
  removeMany(@Body() body: { ids: string[] }) {
    return this.commsService.removeManyAdmin(body.ids);
  }
}
