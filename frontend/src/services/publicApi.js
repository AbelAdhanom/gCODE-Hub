// Public-site API client — matches the dual-mode pattern of authApi.js.
// Set VITE_USE_MOCK=false to switch from local mock data to the real backend.

import { api, USE_MOCK } from './api';
import { sleep } from '../utils/helpers';

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_COURSES = [
  {
    id: 'c1',
    slug: 'full-stack-web-development',
    title: 'Full-Stack Web Development',
    category: 'Web',
    level: 'intermediate',
    deliveryMode: 'hybrid',
    price: 12000,
    currency: 'ETB',
    description: 'Master React, Node.js, and PostgreSQL from design to deployment.',
    startDate: '2026-09-01T00:00:00Z',
    endDate: '2026-12-01T00:00:00Z',
    trainer: { user: { fullName: 'Yonas Haile' }, specialization: 'Full-Stack' },
    branch: { name: 'Addis Ababa Main', city: 'Addis Ababa' },
    reviews: [],
  },
  {
    id: 'c2',
    slug: 'data-science-with-python',
    title: 'Data Science with Python',
    category: 'Data',
    level: 'beginner',
    deliveryMode: 'online',
    price: 9500,
    currency: 'ETB',
    description: 'Learn pandas, matplotlib, and scikit-learn with real-world datasets.',
    startDate: '2026-10-01T00:00:00Z',
    endDate: null,
    trainer: { user: { fullName: 'Sara Bekele' }, specialization: 'Data Science' },
    branch: null,
    reviews: [],
  },
  {
    id: 'c3',
    slug: 'ui-ux-design-fundamentals',
    title: 'UI/UX Design Fundamentals',
    category: 'Design',
    level: 'beginner',
    deliveryMode: 'in-person',
    price: 8000,
    currency: 'ETB',
    description: 'Figma, design systems, and usability testing from the ground up.',
    startDate: '2026-09-15T00:00:00Z',
    endDate: '2026-11-15T00:00:00Z',
    trainer: { user: { fullName: 'Liya Tadesse' }, specialization: 'UX Design' },
    branch: { name: 'Hawassa Branch', city: 'Hawassa' },
    reviews: [],
  },
];

const MOCK_TESTIMONIALS = [
  {
    id: 't1',
    authorName: 'Meron Alemu',
    authorRole: 'Software Engineer',
    organization: 'Ethio Telecom',
    content: 'gCODE-Hub gave me the practical skills I needed to land my first dev job.',
    rating: 5,
  },
  {
    id: 't2',
    authorName: 'Daniel Girma',
    authorRole: 'Product Manager',
    organization: 'Safaricom Ethiopia',
    content: 'The consultancy team helped us modernise our internal tools in record time.',
    rating: 5,
  },
  {
    id: 't3',
    authorName: 'Tigist Wolde',
    authorRole: 'UX Designer',
    organization: 'Freelance',
    content: 'Excellent instructors and a curriculum that keeps pace with the industry.',
    rating: 4,
  },
];

const MOCK_TEAM = [
  { id: 'tm1', name: 'Abel Adhanom', role: 'CEO & Lead Trainer', expertiseArea: 'Full-Stack, Architecture', photoUrl: null, bio: 'Founder of gCODE-Hub with 12 years of software engineering experience.' },
  { id: 'tm2', name: 'Hiwot Mekonnen', role: 'Head of Design', expertiseArea: 'UX, Product Design', photoUrl: null, bio: 'Passionate about human-centred design and accessible interfaces.' },
  { id: 'tm3', name: 'Biruk Tadesse', role: 'Senior Consultant', expertiseArea: 'Cloud, DevOps', photoUrl: null, bio: 'AWS certified architect with expertise in scalable Ethiopian startups.' },
];

const MOCK_PORTFOLIO = [
  { id: 'p1', slug: 'ethio-crm', title: 'Ethio CRM', client: 'Private Bank', description: 'Custom CRM for a leading Ethiopian bank.', tags: ['React', 'NestJS', 'PostgreSQL'], imageUrl: null, completedAt: '2025-03-01T00:00:00Z' },
  { id: 'p2', slug: 'school-management-system', title: 'School Management System', client: 'Ministry of Education', description: 'Nation-wide student tracking and reporting platform.', tags: ['Next.js', 'Node.js', 'MySQL'], imageUrl: null, completedAt: '2024-11-01T00:00:00Z' },
];

// ─── Mock implementations ─────────────────────────────────────────────────────

async function mockGetCourses(filters = {}) {
  await sleep(400);
  let results = MOCK_COURSES;
  if (filters.category) results = results.filter((c) => c.category === filters.category);
  if (filters.level) results = results.filter((c) => c.level === filters.level);
  if (filters.deliveryMode) results = results.filter((c) => c.deliveryMode === filters.deliveryMode);
  return results;
}

async function mockGetCourse(slug) {
  await sleep(300);
  const course = MOCK_COURSES.find((c) => c.slug === slug);
  if (!course) throw new Error(`Course '${slug}' not found`);
  return course;
}

async function mockGetCategories() {
  await sleep(200);
  return [...new Set(MOCK_COURSES.map((c) => c.category))];
}

async function mockGetTestimonials() {
  await sleep(300);
  return MOCK_TESTIMONIALS;
}

async function mockGetPortfolio() {
  await sleep(300);
  return MOCK_PORTFOLIO;
}

async function mockGetTeam() {
  await sleep(300);
  return MOCK_TEAM;
}

async function mockSubmitContact(data) {
  await sleep(600);
  if (!data.email || !data.message) throw new Error('Email and message are required.');
  return { success: true, message: 'Your message has been received. We will respond within 1–2 business days.' };
}

// ─── Public API (switches between mock and real backend) ──────────────────────

export const publicApi = {
  async getCourses(filters = {}) {
    if (USE_MOCK) return mockGetCourses(filters);
    const params = new URLSearchParams(filters).toString();
    return api.get(`/courses${params ? `?${params}` : ''}`);
  },

  async getCourse(slug) {
    if (USE_MOCK) return mockGetCourse(slug);
    return api.get(`/courses/${slug}`);
  },

  async getCourseCategories() {
    if (USE_MOCK) return mockGetCategories();
    return api.get('/courses/categories');
  },

  async getTestimonials() {
    if (USE_MOCK) return mockGetTestimonials();
    return api.get('/public/testimonials');
  },

  async getPortfolio() {
    if (USE_MOCK) return mockGetPortfolio();
    return api.get('/public/portfolio');
  },

  async getTeam() {
    if (USE_MOCK) return mockGetTeam();
    return api.get('/public/team');
  },

  async submitContact(data) {
    if (USE_MOCK) return mockSubmitContact(data);
    return api.post('/contact', data);
  },
};
