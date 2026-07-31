import { ROUTES } from './routes';
import { ROLES } from './roles';

// Icon keys are rendered by <NavIcon /> inside components/admin/Sidebar.jsx
// `roles` — which roles see this item (RBAC visibility).
export const ADMIN_NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      {
        label: 'Dashboard',
        to: ROUTES.ADMIN_DASHBOARD,
        icon: 'dashboard',
        end: true,
        roles: [ROLES.SYSADMIN, ROLES.LEADER, ROLES.TRAINER],
      },
    ],
  },
  {
    label: 'Management',
    items: [
      {
        label: 'Users',
        to: ROUTES.ADMIN_USERS,
        icon: 'users',
        comingSoon: true,
        roles: [ROLES.SYSADMIN, ROLES.LEADER],
      },
      {
        label: 'Reports',
        to: ROUTES.ADMIN_REPORTS,
        icon: 'reports',
        comingSoon: true,
        roles: [ROLES.SYSADMIN, ROLES.LEADER],
      },
    ],
  },
  {
    label: 'Training',
    items: [
      {
        label: 'Courses',
        to: ROUTES.ADMIN_COURSES,
        icon: 'courses',
        comingSoon: true,
        roles: [ROLES.SYSADMIN, ROLES.TRAINER],
      },
    ],
  },
  {
    label: 'System',
    items: [
      {
        label: 'Settings',
        to: ROUTES.ADMIN_SETTINGS,
        icon: 'settings',
        comingSoon: true,
        roles: [ROLES.SYSADMIN],
      },
    ],
  },
];

// Maps a path segment (after /admin) to a human-readable breadcrumb label.
export const ADMIN_BREADCRUMB_LABELS = {
  admin: 'Admin',
  users: 'Users',
  reports: 'Reports',
  courses: 'Courses',
  settings: 'Settings',
};
