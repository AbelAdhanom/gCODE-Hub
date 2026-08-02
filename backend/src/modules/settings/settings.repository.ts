import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class SettingsRepository {
    constructor(private db: DatabaseService) {}

    findAll() {
        return this.db.setting.findMany({ orderBy: { key: 'asc' } });
    }

    async findByKey(key: string) {
        const setting = await this.db.setting.findUnique({ where: { key } });
        if (!setting) {
            throw new NotFoundException({ code: 'SETTING_NOT_FOUND', message: `Setting '${key}' not found` });
        }
        return setting;
    }

    // Create or update — Setting.key is unique so upsert is the right primitive
    upsert(key: string, value: string) {
        return this.db.setting.upsert({
            where:  { key },
            update: { value },
            create: { key, value },
        });
    }
}
