import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { QueryCategoriesDto } from './dto/query-categories.dto';
import { ReorderCategoriesDto } from './dto/reorder-categories.dto';

@Controller('admin/categories')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'staff')
export class CategoriesAdminController {
    constructor(private service: CategoriesService) {}

    @Get()
    findAll(@Query() query: QueryCategoriesDto) {
        return this.service.findAll(query);
    }

    @Get(':id')
    findById(@Param('id') id: string) {
        return this.service.findById(id);
    }

    @Post()
    create(@Body() dto: CreateCategoryDto, @CurrentUser('sub') actorId: string) {
        return this.service.create(dto, actorId);
    }

    @Patch('reorder')
    reorder(@Body() dto: ReorderCategoriesDto, @CurrentUser('sub') actorId: string) {
        return this.service.reorder(dto, actorId);
    }

    @Patch(':id')
    update(
        @Param('id') id: string,
        @Body() dto: UpdateCategoryDto,
        @CurrentUser('sub') actorId: string,
    ) {
        return this.service.update(id, dto, actorId);
    }

    @Patch(':id/archive')
    archive(@Param('id') id: string, @CurrentUser('sub') actorId: string) {
        return this.service.archive(id, actorId);
    }

    @Delete(':id')
    delete(@Param('id') id: string, @CurrentUser('sub') actorId: string) {
        return this.service.delete(id, actorId);
    }
}