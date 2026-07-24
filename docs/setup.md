# gCODE-Hub — Local Development Setup

## Prerequisites

- Node.js 20+
- Docker Desktop
- Git

---

## 1. Clone the repository

```bash
git clone <repo-url>
cd gcode-hub
```

## 2. Start the database

```bash
docker-compose up postgres -d
```

Wait for the container to be healthy:

```bash
docker ps
# gcode_postgres should show status: healthy
```

## 3. Configure environment variables

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` if your Postgres credentials differ from the defaults.

## 4. Install backend dependencies

```bash
cd backend
npm install
```

## 5. Run database migrations

```bash
npx prisma migrate dev
```

## 6. Seed the database

```bash
npx prisma db seed
```

This inserts the 7 base roles (`admin`, `staff`, `trainer`, `learner`, `client`, `job_seeker`, `vendor`).

## 7. Start the backend

```bash
npm run start:dev
```

Server runs at `http://localhost:3000`. API base path: `/api/v1`.

---

## Useful Prisma commands

| Command | Purpose |
|---|---|
| `npx prisma migrate dev --name <name>` | Create and apply a new migration |
| `npx prisma migrate reset` | Wipe DB and replay all migrations + seed |
| `npx prisma migrate status` | Check migration state |
| `npx prisma studio` | Open visual DB browser at `localhost:5555` |
| `npx prisma generate` | Regenerate Prisma client after schema changes |
