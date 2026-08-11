export const ROUTES = {
  HOME: '/',
  ABOUT: '/about',
  SERVICES: '/services',
  COURSES: '/courses',
  PRODUCTS: '/products',
  VACANCIES: '/vacancies',
  TENDERS: '/tenders',
  LOGIN: '/login',
  ADMIN: '/admin',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_SYNC_LOGS: '/admin/sync-logs'
};

export const courseDetailPath = (slug) => `/courses/${slug}`;
export const productDetailPath = (slug) => `/products/${slug}`;
export const serviceDetailPath = (slug) => `/services/${slug}`;
export const vacancyDetailPath = (slug) => `/vacancies/${slug}`;
export const tenderDetailPath = (slug) => `/tenders/${slug}`;