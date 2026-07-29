import { Injectable } from '@nestjs/common';
import { BranchesRepository } from './branches.repository';

@Injectable()
export class BranchesService {
    constructor(private repo: BranchesRepository) {}

    findAll() {
        return this.repo.findAll();
    }

    findById(id: number) {
        return this.repo.findById(id);
    }
}
