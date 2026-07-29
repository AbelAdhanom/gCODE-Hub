import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class BranchesRepository {
    constructor(private db: DatabaseService) {}

    async findAll() {
        return this.db.branch.findMany({
            where: { isActive: true },
            orderBy: { name: 'asc' },
        });
    }

    async findById(id: number) {
        const branch = await this.db.branch.findUnique({ where: { id } });
        if (!branch || !branch.isActive) {
            throw new NotFoundException({ code: 'BRANCH_NOT_FOUND', message: `Branch ${id} not found` });
        }
        return branch;
    }
}
