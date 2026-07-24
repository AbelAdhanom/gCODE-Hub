import { ConflictException, NotFoundException, ForbiddenException, GoneException } from '@nestjs/common';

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
