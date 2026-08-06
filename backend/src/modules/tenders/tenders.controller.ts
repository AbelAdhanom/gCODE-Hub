import {
    Body,
    Controller,
    Get,
    Param,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common';
import { TendersService } from './tenders.service';
import { SubmitProposalDto } from './dto/submit-proposal.dto';
import { QueryTendersDto } from './dto/query-tenders.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../decorators/current-user.decorator';

@Controller('tenders')
export class TendersController {
    constructor(private tendersService: TendersService) { }

    // ─── Public ───────────────────────────────────────────────────────────────

    // GET /api/v1/tenders
    @Get()
    getPublishedTenders(@Query() query: QueryTendersDto) {
        return this.tendersService.getPublishedTenders(query);
    }

    // GET /api/v1/tenders/:slug
    @Get(':slug')
    getTenderBySlug(@Param('slug') slug: string) {
        return this.tendersService.getTenderBySlug(slug);
    }

    // ─── Vendor: Proposals ────────────────────────────────────────────────────

    // POST /api/v1/tenders/:id/propose
    @Post(':id/propose')
    @UseGuards(JwtAuthGuard)
    submitProposal(
        @Param('id') id: string,
        @Body() dto: SubmitProposalDto,
        @CurrentUser() user: any,
    ) {
        return this.tendersService.submitProposal(id, user.id, dto);
    }

    // GET /api/v1/tenders/my/proposals
    @Get('my/proposals')
    @UseGuards(JwtAuthGuard)
    getMyProposals(@CurrentUser() user: any) {
        return this.tendersService.getMyProposals(user.id);
    }
}
