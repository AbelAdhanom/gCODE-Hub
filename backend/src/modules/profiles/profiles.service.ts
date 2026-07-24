import { Injectable } from '@nestjs/common';
import { ProfilesRepository } from './profiles.repository';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfilesService {
    constructor(
        private repo: ProfilesRepository,
        private auditLogs: AuditLogsService,
    ) { }

    async getProfile(userId: string) {
        return this.repo.findByUserId(userId);
    }

    async updateProfile(userId: string, dto: UpdateProfileDto) {
        // Build update payload — only include fields explicitly provided
        const data: Record<string, unknown> = {};

        if (dto.firstName !== undefined) data.firstName = dto.firstName;
        if (dto.lastName !== undefined) data.lastName = dto.lastName;
        if (dto.phone !== undefined) data.phone = dto.phone;
        if (dto.bio !== undefined) data.bio = dto.bio;
        if (dto.address !== undefined) data.address = dto.address;
        if (dto.gender !== undefined) data.gender = dto.gender;
        if (dto.dateOfBirth !== undefined) {
            const dob = new Date(dto.dateOfBirth);
            if (dob > new Date()) {
                throw Object.assign(new Error('dateOfBirth cannot be in the future'), { status: 400 });
            }
            data.dateOfBirth = dob;
        }
        if (dto.preferredLanguage !== undefined) data.preferredLang = dto.preferredLanguage;
        if (dto.timeZone !== undefined) data.timeZone = dto.timeZone;
        if (dto.linkedinUrl !== undefined) data.linkedinUrl = dto.linkedinUrl;
        if (dto.githubUrl !== undefined) data.githubUrl = dto.githubUrl;

        const profile = await this.repo.upsert(userId, data as any);

        await this.auditLogs.record({
            actorId: userId,
            action: 'update',
            entity: 'profile',
            entityId: profile.id,
            changes: data as Record<string, unknown>,
        });

        return {
            success: true,
            message: 'Profile updated successfully.',
            data: {
                id: profile.id,
                firstName: profile.firstName,
                lastName: profile.lastName,
                phone: profile.phone,
                bio: profile.bio,
                address: profile.address,
                gender: profile.gender,
                dateOfBirth: profile.dateOfBirth,
                preferredLanguage: profile.preferredLang,
                timeZone: profile.timeZone,
                linkedinUrl: profile.linkedinUrl,
                githubUrl: profile.githubUrl,
            },
        };
    }
}
