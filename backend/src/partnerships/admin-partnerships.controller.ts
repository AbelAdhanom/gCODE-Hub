import { Controller, Get, Post, Patch, Delete, Body, Param, Query, HttpCode, HttpStatus, UseGuards, Request } from '@nestjs/common';
import { PartnershipsService } from './partnerships.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { PartnershipStatus } from '@prisma/client';

@Controller('v1/admin/partnerships')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminPartnershipsController {
  constructor(private readonly partnershipsService: PartnershipsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() query: any) {
    return this.partnershipsService.findAll(query);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findById(@Param('id') id: string) {
    const partnership = await this.partnershipsService.findById(id);
    return {
      success: true,
      data: partnership,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: any, @Request() req: any) {
    const partnership = await this.partnershipsService.create(dto);
    return {
      success: true,
      message: 'Partner created successfully',
      data: partnership,
    };
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(@Param('id') id: string, @Body() dto: any) {
    const partnership = await this.partnershipsService.update(id, dto);
    return {
      success: true,
      message: 'Partner updated successfully',
      data: partnership,
    };
  }

  @Patch(':id/status')
  @HttpCode(HttpStatus.OK)
  async updateStatus(@Param('id') id: string, @Body('status') status: PartnershipStatus) {
    const partnership = await this.partnershipsService.updateStatus(id, status);
    return {
      success: true,
      message: 'Partner status updated successfully',
      data: partnership,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id') id: string) {
    await this.partnershipsService.delete(id);
    return {
      success: true,
      message: 'Partner deleted successfully',
    };
  }
}
