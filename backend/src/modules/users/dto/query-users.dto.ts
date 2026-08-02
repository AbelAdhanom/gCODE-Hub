import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { RoleName, UserStatus } from '@prisma/client';

const VALID_ROLES: RoleName[] = ['admin', 'staff', 'trainer', 'learner', 'client', 'job_seeker', 'vendor'];
const VALID_STATUSES: UserStatus[] = ['pending_verification', 'active', 'suspended', 'deactivated', 'banned'];

export class QueryUsersDto {
    @IsOptional()
    @IsIn(VALID_ROLES, { message: `role must be one of: ${VALID_ROLES.join(', ')}` })
    role?: RoleName;

    @IsOptional()
    @IsIn(VALID_STATUSES, { message: `status must be one of: ${VALID_STATUSES.join(', ')}` })
    status?: UserStatus;

    @IsOptional()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.trim())
    search?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit?: number = 20;
}
