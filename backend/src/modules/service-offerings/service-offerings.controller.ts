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
import { RoleName } from '@prisma/client';
import { ServiceOfferingsService } from './service-offerings.service';
import { CreateServiceOfferingDto } from './dto/create-service-offering.dto';
import { UpdateServiceOfferingDto } from './dto/update-service-offering.dto';
import { QueryServiceOfferingsDto } from './dto/query-service-offerings.dto';
import { ReorderServiceOfferingsDto } from './dto/reorder-service-offerings.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';

// ── Public routes ──────────────────────────────────────────────────────────────
@Controller('public/services')
export class PublicServiceOfferingsController {
    constructor(private service: ServiceOfferingsService) {}

    // GET /api/v1/public/services
    @Get()
    getAll(@Query() query: QueryServiceOfferingsDto) {
        return this.service.getPublished(query);
    }

    // GET /api/v1/public/services/:slug
    @Get(':slug')
    getBySlug(@Param('slug') slug: string) {
        return this.service.getBySlug(slug);
    }
}

// ── Admin routes ───────────────────────────────────────────────────────────────
@Controller('admin/services')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleName.admin, RoleName.staff)
export class AdminServiceOfferingsController {
    constructor(private service: ServiceOfferingsService) {}

    // GET /api/v1/admin/services
    @Get()
    findAll(@Query() query: QueryServiceOfferingsDto) {
        return this.service.findAll(query);
    }

    // GET /api/v1/admin/services/:id
    @Get(':id')
    findById(@Param('id') id: string) {
        return this.service.findById(id);
    }

    // POST /api/v1/admin/services
    @Post()
    create(@Body() dto: CreateServiceOfferingDto, @CurrentUser() actor: any) {
        return this.service.create(dto, actor.id);
    }

    // PATCH /api/v1/admin/services/reorder
    @Patch('reorder')
    reorder(@Body() dto: ReorderServiceOfferingsDto, @CurrentUser() actor: any) {
        return this.service.reorder(dto, actor.id);
    }

    // PATCH /api/v1/admin/services/:id
    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: UpdateServiceOfferingDto, @CurrentUser() actor: any) {
        return this.service.update(id, dto, actor.id);
    }

    // PATCH /api/v1/admin/services/:id/archive
    @Patch(':id/archive')
    archive(@Param('id') id: string, @CurrentUser() actor: any) {
        return this.service.archive(id, actor.id);
    }

    // DELETE /api/v1/admin/services/:id
    @Delete(':id')
    delete(@Param('id') id: string, @CurrentUser() actor: any) {
        return this.service.delete(id, actor.id);
    }
}
