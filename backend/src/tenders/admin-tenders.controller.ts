import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, Query, UseGuards, HttpCode, HttpStatus,
  UseInterceptors, UploadedFile, BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Multer } from 'multer';
import { TendersService } from './tenders.service';
import { CreateTenderDto } from './dto/create-tender.dto';
import { UpdateTenderDto } from './dto/update-tender.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { DatabaseService } from '../database/database.service';

@Controller('v1/admin/tenders')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminTendersController {
  constructor(
    private readonly service: TendersService,
    private readonly db: DatabaseService,
  ) {}

  @Get()
  async getAll(@Query() params: any) {
    const data = await this.service.getAll(params);
    return {
      success: true,
      message: 'Tenders retrieved successfully',
      data,
    };
  }

  @Get(':id/proposals')
  async getProposals(@Param('id') tenderId: string) {
    const proposals = await this.db.tenderProposal.findMany({
      where: { tenderId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            profile: {
              select: { firstName: true, lastName: true, phone: true, bio: true },
            },
          },
        },
        tender: { select: { id: true, title: true, referenceNumber: true } },
      },
      orderBy: { submittedAt: 'desc' },
    });
    return {
      success: true,
      message: 'Proposals retrieved successfully',
      data: { proposals, total: proposals.length },
    };
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    const data = await this.service.getById(id);
    return {
      success: true,
      message: 'Tender retrieved successfully',
      data,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateTenderDto) {
    const data = await this.service.create(dto);
    return {
      success: true,
      message: 'Tender created successfully',
      data,
    };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateTenderDto) {
    const data = await this.service.update(id, dto);
    return {
      success: true,
      message: 'Tender updated successfully',
      data,
    };
  }

  @Patch(':id/publish')
  async publish(@Param('id') id: string) {
    const data = await this.service.publish(id);
    return {
      success: true,
      message: 'Tender published successfully',
      data,
    };
  }

  @Patch(':id/close')
  async close(@Param('id') id: string) {
    const data = await this.service.close(id);
    return {
      success: true,
      message: 'Tender closed successfully',
      data,
    };
  }

  @Patch(':id/award')
  async award(
    @Param('id') id: string,
    @Body() body: { userId?: string; winnerName?: string; awardedAt?: string },
  ) {
    const data = await this.service.award(id, body);
    return {
      success: true,
      message: 'Tender awarded successfully',
      data,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id') id: string) {
    await this.service.delete(id);
    return {
      success: true,
      message: 'Tender deleted successfully',
      data: null,
    };
  }

  @Post('bulk-delete')
  @HttpCode(HttpStatus.OK)
  async bulkDelete(@Body('ids') ids: string[]) {
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      throw new BadRequestException('No tender IDs provided for deletion');
    }
    const result = await this.service.deleteMany(ids);
    return {
      success: true,
      message: 'Selected tenders deleted successfully',
      data: result,
    };
  }

  @Post('bulk-import')
  @UseInterceptors(FileInterceptor('file'))
  @HttpCode(201)
  async bulkImport(@UploadedFile() file: Multer.File): Promise<any> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const result = await this.service.bulkImport(file);
    return {
      success: true,
      statusCode: 201,
      message: 'Bulk import successful',
      data: result,
    };
  }
}
