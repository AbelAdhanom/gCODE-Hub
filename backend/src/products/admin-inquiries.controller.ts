import {
  Controller,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { UpdateInquiryStatusDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@Controller('v1/admin/inquiries')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminInquiriesController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getInquiries(@Query() query: any) {
    return this.productsService.findAllSoftwareInquiries(query);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getInquiryById(@Param('id') id: string) {
    const inquiry = await this.productsService.findSoftwareInquiryById(id);
    return {
      success: true,
      message: 'Inquiry retrieved successfully',
      data: inquiry,
    };
  }

  @Patch(':id/status')
  @HttpCode(HttpStatus.OK)
  async updateInquiryStatus(@Param('id') id: string, @Body() dto: UpdateInquiryStatusDto) {
    const inquiry = await this.productsService.updateSoftwareInquiryStatus(id, dto.status as any);
    return {
      success: true,
      message: 'Inquiry status updated successfully',
      data: inquiry,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async deleteInquiry(@Param('id') id: string) {
    await this.productsService.deleteSoftwareInquiry(id);
    return {
      success: true,
      message: 'Inquiry deleted successfully',
    };
  }
}
