import { Controller, Post, Body, HttpCode, HttpStatus, Request, UseGuards } from '@nestjs/common';
import { PartnershipsService } from './partnerships.service';

@Controller('v1/partnerships')
export class PartnershipsController {
  constructor(private readonly partnershipsService: PartnershipsService) {}

  @Post('request')
  @HttpCode(HttpStatus.CREATED)
  async createRequest(@Body() dto: any, @Request() req: any) {
    const userId = req.user?.userId; // Optional, they might not be logged in
    const partnership = await this.partnershipsService.create(dto, userId);
    
    return {
      success: true,
      message: 'Partnership request submitted successfully',
      data: partnership,
    };
  }
}
