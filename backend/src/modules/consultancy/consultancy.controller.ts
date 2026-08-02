import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ConsultancyService } from './consultancy.service';
import { CreateConsultancyRequestDto } from './dto/create-consultancy-request.dto';
import { CreateSoftwareInquiryDto } from './dto/create-software-inquiry.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../decorators/current-user.decorator';

// Submission endpoints require authentication because the schema links
// every request to a userId. Public browsing (GET /services) uses the
// ServicesModule (GET /public/* routes).
@Controller('services')
@UseGuards(JwtAuthGuard)
export class ConsultancyController {
    constructor(private consultancyService: ConsultancyService) {}

    // POST /api/v1/services/consultancy
    @Post('consultancy')
    submitConsultancy(@CurrentUser() user: any, @Body() dto: CreateConsultancyRequestDto) {
        return this.consultancyService.submitConsultancyRequest(user.id, dto);
    }

    // POST /api/v1/services/software-inquiry
    @Post('software-inquiry')
    submitSoftwareInquiry(@CurrentUser() user: any, @Body() dto: CreateSoftwareInquiryDto) {
        return this.consultancyService.submitSoftwareInquiry(user.id, dto);
    }
}
