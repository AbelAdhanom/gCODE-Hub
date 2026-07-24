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
