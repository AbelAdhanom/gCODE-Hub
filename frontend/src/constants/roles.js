// RBAC roles — aligned with the User Management epic.
// Canonical values are stored on the user record (and returned by the API).
export const ROLES = {
  SYSADMIN: 'sysadmin',
  LEADER: 'leader',
  TRAINER: 'trainer',
  LEARNER: 'learner',

  // Backward-compatible aliases — existing code references the old names.
  ADMIN: 'sysadmin',
  MANAGER: 'leader',
  USER: 'learner',
};

export const ROLE_LABELS = {
  [ROLES.SYSADMIN]: 'System Administrator',
  [ROLES.LEADER]: 'Leader',
  [ROLES.TRAINER]: 'Trainer',
  [ROLES.LEARNER]: 'Learner',
};

// One-line descriptions used by the profile page and role pickers.
export const ROLE_DESCRIPTIONS = {
  [ROLES.SYSADMIN]: 'Full platform control — users, roles, branches, settings and audit logs.',
  [ROLES.LEADER]: 'Team oversight — members, reports and approvals.',
  [ROLES.TRAINER]: 'Training delivery — courses, learners, progress and certificates.',
  [ROLES.LEARNER]: 'Personal account — profile, enrollments, progress and certificates.',
};

// Read-only permission descriptions shown on the profile page.
export const ROLE_PERMISSIONS = {
  [ROLES.SYSADMIN]: [
    'Full platform administration',
    'Manage all users, roles and branches',
    'Access system settings and audit logs',
  ],
  [ROLES.LEADER]: [
    'Manage team members and their access',
    'View team reports and analytics',
    'Approve enrollments and submissions',
  ],
  [ROLES.TRAINER]: [
    'Manage assigned courses and content',
    'Track learner progress and results',
    'Issue certificates',
  ],
  [ROLES.LEARNER]: [
    'View and edit own profile',
    'Enroll in courses and track progress',
    'Access certificates and support',
  ],
};

// RBAC matrix — which roles may access which area of the app.
export const ROLE_ACCESS = {
  ADMIN_DASHBOARD: [ROLES.SYSADMIN, ROLES.LEADER, ROLES.TRAINER],
  USER_MANAGEMENT: [ROLES.SYSADMIN, ROLES.LEADER],
  REPORTS: [ROLES.SYSADMIN, ROLES.LEADER],
  SETTINGS: [ROLES.SYSADMIN],
  TRAINER_PORTAL: [ROLES.SYSADMIN, ROLES.TRAINER],
};

// Normalises legacy mock roles (admin/manager/user) to canonical RBAC values.
export function normalizeRole(role) {
  if (!role) return null;
  const canonical = {
    admin: ROLES.SYSADMIN,
    manager: ROLES.LEADER,
    user: ROLES.LEARNER,
  };
  return canonical[role] || role;
}

export function hasRole(user, ...allowedRoles) {
  return Boolean(user && allowedRoles.includes(normalizeRole(user.role)));
}

export function canAccess(user, accessKey) {
  const allowed = ROLE_ACCESS[accessKey];
  return Array.isArray(allowed) && hasRole(user, ...allowed);
}

export function getRoleLabel(role) {
  return ROLE_LABELS[normalizeRole(role)] || role || '';
}
