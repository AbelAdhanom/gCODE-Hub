import { IsIn } from 'class-validator';
import { UserStatus } from '@prisma/client';

// pending_verification is set only by the invite flow — not settable by admins.
const SETTABLE_STATUSES: UserStatus[] = ['active', 'suspended', 'deactivated', 'banned'];

export class UpdateUserStatusDto {
    @IsIn(SETTABLE_STATUSES, {
        message: `status must be one of: ${SETTABLE_STATUSES.join(', ')}`,
    })
    status: UserStatus;
}
