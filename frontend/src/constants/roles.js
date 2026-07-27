export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  USER: 'user',
};

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Administrator',
  [ROLES.MANAGER]: 'Manager',
  [ROLES.USER]: 'Standard User',
};

// Read-only permission descriptions shown on the profile page.
export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: [
    'Manage all users',
    'Access system settings',
    'View audit logs',
  ],
  [ROLES.MANAGER]: [
    'Manage team members',
    'View team reports',
  ],
  [ROLES.USER]: [
    'View and edit own profile',
    'Change own password',
  ],
};
