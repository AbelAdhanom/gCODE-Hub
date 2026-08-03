import { IsEnum } from 'class-validator';
import { ApplicationStatus } from '@prisma/client';

export class UpdateApplicationStatusDto {
    @IsEnum(ApplicationStatus, {
        message: `status must be one of: ${Object.values(ApplicationStatus).join(', ')}`,
    })
    status: ApplicationStatus;
}
