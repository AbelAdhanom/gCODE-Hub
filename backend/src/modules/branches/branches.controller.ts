import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { BranchesService } from './branches.service';

// Public — no auth required.
@Controller('branches')
export class BranchesController {
    constructor(private branchesService: BranchesService) {}

    // GET /api/v1/branches
    @Get()
    findAll() {
        return this.branchesService.findAll();
    }

    // GET /api/v1/branches/:id
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.branchesService.findById(id);
    }
}
