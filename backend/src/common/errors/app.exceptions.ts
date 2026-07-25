import {
    ConflictException,
    NotFoundException,
    ForbiddenException,
    GoneException,
    UnauthorizedException,
} from '@nestjs/common';

export class EmailAlreadyExistsException extends ConflictException {
    constructor() {
        super({ code: 'EMAIL_ALREADY_EXISTS', message: 'Email already has a pending invite or active account' });
    }
}

export class RoleNotFoundException extends NotFoundException {
    constructor() {
        super({ code: 'ROLE_NOT_FOUND', message: 'Role not found' });
    }
}

export class InsufficientPrivilegeException extends ForbiddenException {
    constructor() {
        super({ code: 'INSUFFICIENT_PRIVILEGE', message: 'You do not have permission to assign this role' });
    }
}

export class InviteNotFoundException extends NotFoundException {
    constructor() {
        super({ code: 'INVITE_NOT_FOUND', message: 'Invite not found' });
    }
}

export class InviteNotActiveException extends GoneException {
    constructor() {
        super({ code: 'INVITE_NOT_ACTIVE', message: 'Invite has expired or already been used' });
    }
}

export class InvalidCredentialsException extends UnauthorizedException {
    constructor() {
        super({ code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' });
    }
}

export class AccountNotActiveException extends ForbiddenException {
    constructor(status: string) {
        const messages: Record<string, string> = {
            pending_verification: 'Account not activated — check your invite email',
            suspended: 'Account suspended — contact a SysAdmin',
            deactivated: 'Account deactivated',
            banned: 'Account banned',
        };
        super({ code: 'ACCOUNT_NOT_ACTIVE', message: messages[status] ?? 'Account is not active' });
    }
}

export class InvalidRefreshTokenException extends UnauthorizedException {
    constructor() {
        super({ code: 'INVALID_REFRESH_TOKEN', message: 'Refresh token is invalid or expired' });
    }
}

export class RefreshTokenReuseException extends UnauthorizedException {
    constructor() {
        super({ code: 'REFRESH_TOKEN_REUSE_DETECTED', message: 'Suspicious activity detected — all sessions have been revoked' });
    }
}
