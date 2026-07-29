export const ROUTES = {
  // ── Public site ──────────────────────────────────────────────────────────
  LANDING: '/',
  COURSES: '/courses',
  COURSE_DETAIL: '/courses/:slug',
  SERVICES: '/services',
  ABOUT: '/about',
  CONTACT: '/contact',

  // ── Auth ─────────────────────────────────────────────────────────────────
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',

  // ── Authenticated user ────────────────────────────────────────────────────
  PROFILE: '/profile',
  EDIT_PROFILE: '/profile/edit',
  CHANGE_PASSWORD: '/profile/change-password',

  // ── Admin ─────────────────────────────────────────────────────────────────
  ADMIN_DASHBOARD: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_REPORTS: '/admin/reports',
  ADMIN_SETTINGS: '/admin/settings',

  NOT_FOUND: '*',
};

// Helper to build parameterised paths, e.g. courseDetailPath('intro-to-react')
export function courseDetailPath(slug) {
  return `/courses/${slug}`;
}
