import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class ProfilesRepository {
    constructor(private db: DatabaseService) { }

    async findByUserId(userId: string) {
        const profile = await this.db.profile.findUnique({ where: { userId } });
        if (!profile) throw new NotFoundException({ message: 'User not found' });
        return profile;
    }

    async upsert(userId: string, data: Partial<{
        firstName: string;
        lastName: string;
        phone: string;
        bio: string;
        address: string;
        gender: string;
        dateOfBirth: Date;
        preferredLang: string;
        timeZone: string;
        linkedinUrl: string;
        githubUrl: string;
        avatarUrl: string;
        cvUrl: string;
    }>) {
        return this.db.profile.upsert({
            where: { userId },
            update: data,
            create: {
                userId,
                firstName: data.firstName ?? '',
                lastName: data.lastName ?? '',
                ...data,
            },
        });
    }
}
