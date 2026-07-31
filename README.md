# gCODE-Hub

gCODE-hub is the unified digital front door and back office for gCODE Technologies. It combines a public-facing website with a Learning Management System (LMS) integration — the same platform used to discover and request gCODE's services, enroll in training, apply for jobs, and submit tenders.

## Architecture

```
Frontend (React + Vite) → API Layer → NestJS → Prisma → PostgreSQL
```

Three layers, one platform:

- **Layer 1 — Public & Account Website**: course catalog, service listings, portfolio, job board, tenders, events, and user dashboards
- **Layer 2 — LMS Integration**: syncs website enrollments to a live LMS account, keeps progress and certificates flowing back to the user's dashboard
- **Layer 3 — Admin & Operations Backend**: content, recruitment, tenders, branches, finances, and reporting

## Quick Start

See [docs/setup.md](docs/setup.md) for full local development setup.

```bash
# Start database
docker-compose up postgres -d

# Install and migrate
cd backend && npm install
npx prisma migrate dev
npx prisma db seed

# Start backend
npm run start:dev
```

## Documentation

| Doc | Description |
|---|---|
| [docs/setup.md](docs/setup.md) | Local development setup |
| [docs/env.md](docs/env.md) | Environment variables reference |
| [docs/database-schema.md](docs/database-schema.md) | Database tables and design decisions |
| [docs/architecture.md](docs/architecture.md) | System design |
| [docs/api.md](docs/api.md) | API endpoint reference |
| [docs/deployment.md](docs/deployment.md) | Staging and production deployment |

## Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, Zustand |
| Backend | NestJS, TypeScript |
| Database | PostgreSQL via Prisma 5 |
| Containerization | Docker, Docker Compose |

## Contributing

Branch naming: `feature/<name>`, `bugfix/<name>`, `hotfix/<name>`

Commit messages follow semantic convention: `feat: ...`, `fix: ...`, `chore: ...`

All PRs require code review before merging into `develop` or `main`.

# Frontend (React + Vite)

The gCODE-HUB frontend combines a public-facing home page with a full
account portal and an RBAC-guarded admin area — built with React 18, React
Router v6, and plain CSS powered by design-system tokens.

## Features

- **Home page** with section anchors — Hero, Services, Courses,
  Testimonials, Footer (`src/pages/Landing.jsx`)
- **Design tokens** — colors, typography, spacing, radius, shadow and motion
  defined in `src/assets/styles/tokens.css` and consumed by the layout
- **RBAC role guards** — SysAdmin / Leader / Trainer / Learner roles with
  per-role route access, sidebar visibility, and a dedicated 403 page
  (`src/constants/roles.js`, `src/components/navigation/ProtectedRoute.jsx`)
- **Account flows** — login, profile view/edit, change password, and
  forgot/reset password (`src/pages/*`)
- **Admin panel** — layout + placeholder dashboard and module pages, gated
  by role (`/admin`, `/admin/users`, `/admin/courses`, ...)
- **Shared layout** — sticky header/navbar, footer, responsive container

## No backend required (mock mode)

By default (`VITE_USE_MOCK=true` in `.env`), all API calls in
`src/services/authApi.js` and `src/services/profileApi.js` are served by an
in-browser mock that stores data in `localStorage`. The app is fully
interactive out of the box with **no backend server needed**.

**Demo accounts (one per role):**

| Role | Email | Password |
|------|-------|----------|
| SysAdmin | demo@example.com | Password123 |
| Leader | leader@example.com | Password123 |
| Trainer | trainer@example.com | Password123 |

The forgot-password flow doesn't send a real email; after requesting a
reset, the screen shows a "Reset your password" link directly (simulating
the emailed link).

### Connecting a real backend

When you have a real API, set in `.env`:
```
VITE_USE_MOCK=false
VITE_API_BASE_URL=https://your-api.example.com/api
```
Then implement matching endpoints on your server:

| Method | Path                     | Purpose                     |
|--------|--------------------------|------------------------------|
| POST   | /auth/login              | `{ email, password }` → `{ token, user }` |
| GET    | /auth/me                 | Bearer token → `{ user }`    |
| POST   | /auth/forgot-password    | `{ email }`                  |
| POST   | /auth/reset-password     | `{ token, newPassword }`     |
| POST   | /auth/change-password    | `{ currentPassword, newPassword }` (auth'd) |
| PUT    | /profile                 | Updated profile fields (auth'd) |

## Getting started

Requirements: Node.js 18+ and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Then open the URL shown in the terminal (default `http://localhost:5173`).

### Other scripts

```bash
npm run build     # production build to dist/
npm run preview   # preview the production build locally
```

## Project structure

```
frontend/
├── src/
│   ├── assets/styles/     # tokens, global, layout, login, profile, landing, admin CSS
│   ├── components/
│   │   ├── admin/         # Sidebar, Topbar, Breadcrumb
│   │   ├── common/        # Button, Input, Card, Alert, Spinner
│   │   ├── forms/         # Login/Profile/ForgotPassword/ResetPassword/ChangePassword forms
│   │   ├── layout/        # Header, Footer
│   │   ├── navigation/    # Navbar, ProtectedRoute
│   │   └── ui/            # ProfileCard, ProfileInfo, RoleBadge
│   ├── pages/              # one component per route (incl. admin/, Forbidden)
│   ├── services/           # api.js, authApi.js, profileApi.js (mock + real)
│   ├── hooks/               # useAuth, useProfile
│   ├── contexts/            # AuthContext
│   ├── layouts/              # MainLayout, AdminLayout
│   ├── constants/             # routes.js, roles.js, adminNav.js
│   ├── utils/                  # validation.js, helpers.js, storage.js
│   ├── App.jsx
│   └── main.jsx
├── tests/
│   ├── unit/
│   └── e2e/
├── package.json
├── vite.config.js
└── .env
```

## Notes

- Routing is handled by `react-router-dom` v6; protected routes
  (`/profile`, `/profile/edit`, `/profile/change-password`, `/admin/*`)
  redirect to `/login` when unauthenticated, and to `/403` when the role
  doesn't have access.
- All forms validate on submit and show inline field errors; server/network
  errors surface in an `Alert` banner above the form.
- Styling is plain CSS using the design tokens in `tokens.css` — no CSS
  framework dependency, so it's easy to re-theme.
