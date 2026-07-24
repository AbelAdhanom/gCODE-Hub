import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { RoleNotFoundException } from '../../common/errors/app.exceptions';

@Injectable()
export class RolesService {
    constructor(private db: DatabaseService) { }

    async findAll() {
        return this.db.role.findMany();
    }

    async findById(id: number) {
        const role = await this.db.role.findUnique({ where: { id } });
        if (!role) throw new RoleNotFoundException();
        return role;
    }
}
