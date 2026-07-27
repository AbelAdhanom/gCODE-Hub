import { ROUTES } from './routes';

// Icon keys are rendered by <NavIcon /> inside components/admin/Sidebar.jsx
export const ADMIN_NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', to: ROUTES.ADMIN_DASHBOARD, icon: 'dashboard', end: true },
    ],
  },
  {
    label: 'Management',
    items: [
      { label: 'Users', to: ROUTES.ADMIN_USERS, icon: 'users', comingSoon: true },
      { label: 'Reports', to: ROUTES.ADMIN_REPORTS, icon: 'reports', comingSoon: true },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Settings', to: ROUTES.ADMIN_SETTINGS, icon: 'settings', comingSoon: true },
    ],
  },
];

// Maps a path segment (after /admin) to a human-readable breadcrumb label.
export const ADMIN_BREADCRUMB_LABELS = {
  admin: 'Admin',
  users: 'Users',
  reports: 'Reports',
  settings: 'Settings',
};
