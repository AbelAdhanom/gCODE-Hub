import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ProfilesService } from './profiles.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../decorators/current-user.decorator';

@Controller('profile')
@UseGuards(JwtAuthGuard)
export class ProfilesController {
    constructor(private profilesService: ProfilesService) { }

    // GET /api/v1/profile
    @Get()
    getProfile(@CurrentUser() user: any) {
        return this.profilesService.getProfile(user.id);
    }

    // PATCH /api/v1/profile
    @Patch()
    updateProfile(@CurrentUser() user: any, @Body() dto: UpdateProfileDto) {
        return this.profilesService.updateProfile(user.id, dto);
    }
}
