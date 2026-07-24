# gCODE-Hub — Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in the values below.

---

## Backend

| Variable | Required | Default | Description |
|---|---|---|---|
| `DATABASE_URL` | ✅ | — | PostgreSQL connection string |
| `PORT` | | `3000` | Port the NestJS server listens on |
| `NODE_ENV` | | `development` | `development` or `production` |

### `DATABASE_URL` format

```
postgresql://<user>:<password>@<host>:<port>/<database>?schema=public
```

Example for local Docker Postgres:

```
postgresql://postgres:postgres@localhost:5432/gcode_hub?schema=public
```

---

## Notes

- Never commit `.env` files — they are listed in `.gitignore`.
- In production, inject environment variables via your deployment platform (Docker secrets, cloud config, etc.).
- Future variables (JWT secret, SMTP credentials, LMS API key, payment gateway key) will be added here as those modules are built.
