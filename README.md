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
# Frontend — Account Portal (React + Vite)

A complete account-management frontend: login, profile view/edit, password
change, and forgot/reset password flow — built with React 18, React Router,
and plain CSS.

## Features

- **Login UI** with validation and error handling (`src/pages/Login.jsx`)
- **My Profile** view — name, email, role, contact info (`src/pages/Profile.jsx`)
- **Forgot password** flow — request a reset token, simulate the emailed
  link, then set a new password (`ForgotPassword.jsx` → `ResetPassword.jsx`)
- **Edit profile** form (`src/pages/EditProfile.jsx`)
- **Change password** from profile settings (`src/pages/ChangePassword.jsx`)
- **Read-only role/permissions** display on the profile page
- **Input validation & error handling** across every form (`src/utils/validation.js`)
- **Shared layout** — sticky header/navbar, footer, responsive container/grid
  (`src/layouts/MainLayout.jsx`, `src/assets/styles/layout.css`)
- **Landing page** skeleton with feature highlights

## No backend required (mock mode)

By default (`VITE_USE_MOCK=true` in `.env`), all API calls in
`src/services/authApi.js` and `src/services/profileApi.js` are served by an
in-browser mock that stores data in `localStorage`. This means the app is
fully interactive out of the box — login, edit your profile, change your
password, and run the full forgot-password flow — with **no backend server
needed**.

**Demo login:**
```
Email:    demo@example.com
Password: Password123
```

The forgot-password flow doesn't send a real email; instead, after
requesting a reset, the screen shows a "Reset your password" link directly
(this simulates clicking the emailed link).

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
│   ├── assets/styles/     # global, layout, login, profile, landing CSS
│   ├── components/
│   │   ├── common/        # Button, Input, Card, Alert, Spinner
│   │   ├── forms/         # Login/Profile/ForgotPassword/ResetPassword/ChangePassword forms
│   │   ├── layout/        # Header, Footer, MainLayout (re-export)
│   │   ├── navigation/    # Navbar, ProtectedRoute
│   │   └── ui/            # ProfileCard, ProfileInfo, RoleBadge
│   ├── pages/              # one component per route
│   ├── services/           # api.js, authApi.js, profileApi.js (mock + real)
│   ├── hooks/               # useAuth, useProfile
│   ├── contexts/            # AuthContext
│   ├── layouts/              # MainLayout (header/footer/outlet)
│   ├── constants/             # routes.js, roles.js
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

## Opening in VS Code

1. Unzip the project.
2. Open the `frontend` folder in VS Code.
3. Open a terminal (`` Ctrl+` ``) and run `npm install` then `npm run dev`.
4. Recommended extensions: ESLint, ES7+ React/Redux/React-Native snippets.

## Notes

- Routing is handled by `react-router-dom` v6; protected routes
  (`/profile`, `/profile/edit`, `/profile/change-password`) redirect to
  `/login` if you're not authenticated.
- All forms validate on submit and show inline field errors; server/network
  errors surface in an `Alert` banner above the form.
- Styling is plain CSS using CSS custom properties defined in
  `global.css` — no CSS framework dependency, so it's easy to re-theme.
