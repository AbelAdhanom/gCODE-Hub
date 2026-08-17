import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ServiceOfferingsService } from './services.service';
import { CreateServiceOfferingDto, UpdateServiceOfferingDto, QueryServiceOfferingsDto } from './dto';
// Note: Uncomment these when JwtAuthGuard and RolesGuard are implemented
// import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
// import { RolesGuard } from '../common/guards/roles.guard';
// import { Roles } from '../common/decorators/roles.decorator';
// import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('v1/admin/services')
// @UseGuards(JwtAuthGuard, RolesGuard)
// @Roles('admin', 'staff')
export class AdminServiceOfferingsController {
  constructor(private readonly servicesService: ServiceOfferingsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() query: QueryServiceOfferingsDto) {
    return this.servicesService.findAll(query);
  }
  @Patch('reorder') async reorder(@Body() body: { items: Array<{ id: string; sortOrder: number }> }) { await this.servicesService.reorder(body.items); return { success: true }; }
  @Patch(':id/publish') async publish(@Param('id') id: string, @Body() body: { isPublished: boolean }) { return this.servicesService.setPublished(id, body.isPublished); }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findById(@Param('id') id: string) {
    const service = await this.servicesService.findById(id);
    return {
      success: true,
      message: 'Service offering retrieved successfully',
      data: service,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateServiceOfferingDto) {
    // @CurrentUser() user: any
    // const service = await this.servicesService.create(dto, user.id);
    const service = await this.servicesService.create(dto, 'temp-user-id');
    return {
      success: true,
      message: 'Service offering created successfully',
      data: service,
    };
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(@Param('id') id: string, @Body() dto: UpdateServiceOfferingDto) {
    // @CurrentUser() user: any
    // const service = await this.servicesService.update(id, dto, user.id);
    const service = await this.servicesService.update(id, dto, 'temp-user-id');
    return {
      success: true,
      message: 'Service offering updated successfully',
      data: service,
    };
  }

  @Patch(':id/archive')
  @HttpCode(HttpStatus.OK)
  async archive(@Param('id') id: string) {
    // @CurrentUser() user: any
    // const service = await this.servicesService.archive(id, user.id);
    const service = await this.servicesService.archive(id, 'temp-user-id');
    return {
      success: true,
      message: 'Service offering archived successfully',
      data: service,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id') id: string) {
    // @CurrentUser() user: any
    // await this.servicesService.delete(id, user.id);
    await this.servicesService.delete(id, 'temp-user-id');
    return {
      success: true,
      message: 'Service offering deleted successfully',
    };
  }
}
