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
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';
import { ReorderProductsDto } from './dto/reorder-products.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';

// ── Public routes ──────────────────────────────────────────────────────────────
@Controller('public/products')
export class PublicProductsController {
    constructor(private service: ProductsService) {}

    // GET /api/v1/public/products
    @Get()
    getAll(@Query() query: QueryProductsDto) {
        return this.service.getPublished(query);
    }

    // GET /api/v1/public/products/:slug
    @Get(':slug')
    getBySlug(@Param('slug') slug: string) {
        return this.service.getBySlug(slug);
    }
}

// ── Admin routes ───────────────────────────────────────────────────────────────
@Controller('admin/products')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleName.admin, RoleName.staff)
export class AdminProductsController {
    constructor(private service: ProductsService) {}

    // GET /api/v1/admin/products
    @Get()
    findAll(@Query() query: QueryProductsDto) {
        return this.service.findAll(query);
    }

    // GET /api/v1/admin/products/:id
    @Get(':id')
    findById(@Param('id') id: string) {
        return this.service.findById(id);
    }

    // POST /api/v1/admin/products
    @Post()
    create(@Body() dto: CreateProductDto, @CurrentUser() actor: any) {
        return this.service.create(dto, actor.id);
    }

    // PATCH /api/v1/admin/products/reorder
    @Patch('reorder')
    reorder(@Body() dto: ReorderProductsDto, @CurrentUser() actor: any) {
        return this.service.reorder(dto, actor.id);
    }

    // PATCH /api/v1/admin/products/:id
    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: UpdateProductDto, @CurrentUser() actor: any) {
        return this.service.update(id, dto, actor.id);
    }

    // PATCH /api/v1/admin/products/:id/archive
    @Patch(':id/archive')
    archive(@Param('id') id: string, @CurrentUser() actor: any) {
        return this.service.archive(id, actor.id);
    }

    // DELETE /api/v1/admin/products/:id
    @Delete(':id')
    delete(@Param('id') id: string, @CurrentUser() actor: any) {
        return this.service.delete(id, actor.id);
    }
}
