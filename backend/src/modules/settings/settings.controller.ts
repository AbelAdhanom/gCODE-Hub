import { Body, Controller, Get, Param, Put, UseGuards } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { SettingsService } from './settings.service';
import { UpsertSettingDto } from './dto/upsert-setting.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';

@Controller('admin/settings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleName.admin)
export class SettingsController {
    constructor(private settingsService: SettingsService) {}

    // GET /api/v1/admin/settings
    @Get()
    findAll() {
        return this.settingsService.findAll();
    }

    // GET /api/v1/admin/settings/:key
    @Get(':key')
    findOne(@Param('key') key: string) {
        return this.settingsService.findByKey(key);
    }

    // PUT /api/v1/admin/settings/:key
    @Put(':key')
    upsert(
        @Param('key') key: string,
        @Body() dto: UpsertSettingDto,
        @CurrentUser() actor: any,
    ) {
        return this.settingsService.upsert(key, dto, actor.id);
    }
}
