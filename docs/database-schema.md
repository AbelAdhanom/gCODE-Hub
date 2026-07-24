# gCODE-Hub — Database Schema

Stack: PostgreSQL via Prisma 5

---

## User Authentication Core

### Enums

#### `UserStatus`
| Value | Meaning |
|---|---|
| `pending_verification` | Registered but email not yet confirmed |
| `active` | Fully verified and operational account |
| `suspended` | Temporarily restricted by admin |
| `deactivated` | Self-deactivated or removed |
| `banned` | Permanently blocked |

#### `RoleName`
| Value | Audience |
|---|---|
| `admin` | Full platform access and configuration |
| `staff` | Internal gCODE staff with operational access |
| `trainer` | Instructor who delivers courses and programs |
| `learner` | Enrolled trainee or student |
| `client` | Business or NGO client seeking services |
| `job_seeker` | Individual applying for job vacancies |
| `vendor` | Vendor or supplier submitting tender proposals |

---

### `roles`

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL PK | |
| `name` | RoleName UNIQUE | Lookup value |
| `description` | TEXT | Optional |

---

### `users`

| Column | Type | Notes |
|---|---|---|
| `id` | UUID PK | `gen_random_uuid()` |
| `email` | VARCHAR(255) UNIQUE | Login identifier, indexed |
| `passwordHash` | VARCHAR(255) | bcrypt/argon2id output only — never plaintext |
| `roleId` | INT FK → roles | Indexed |
| `status` | UserStatus | Default `pending_verification` |
| `emailVerified` | BOOLEAN | Default `false` |
| `lastLoginAt` | TIMESTAMPTZ | Nullable |
| `failedLoginAttempts` | INT | Default `0`, used for lockout logic |
| `lockedUntil` | TIMESTAMPTZ | Nullable, set after too many failed attempts |
| `createdAt` | TIMESTAMPTZ | Auto |
| `updatedAt` | TIMESTAMPTZ | Auto |

Indexes: `idx_users_email`, `idx_users_roleId`

---

### `password_reset_tokens`

Supports the forgot-password flow. Stores a hash of the token, not the raw value.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID PK | |
| `userId` | UUID FK → users | CASCADE delete |
| `tokenHash` | VARCHAR(255) | Hash of the reset token |
| `expiresAt` | TIMESTAMPTZ | |
| `usedAt` | TIMESTAMPTZ | Nullable — set when consumed |
| `createdAt` | TIMESTAMPTZ | Auto |

Index: `idx_password_reset_tokens_userId`

---

### `auth_sessions`

Server-side session tracking — allows users and admins to view and revoke active logins.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID PK | |
| `userId` | UUID FK → users | CASCADE delete |
| `ipAddress` | VARCHAR(45) | Nullable |
| `userAgent` | TEXT | Nullable |
| `createdAt` | TIMESTAMPTZ | Auto |
| `expiresAt` | TIMESTAMPTZ | |
| `revokedAt` | TIMESTAMPTZ | Nullable — set on explicit logout/revoke |

Index: `idx_auth_sessions_userId`

---

## Design Decisions

- Role is a lookup table, not a text field — adding a new audience is a new row, not a migration.
- Status is a constrained enum — a boolean `is_active` can't distinguish pending verification from suspended from banned.
- `passwordHash` stores bcrypt/argon2id output. Both algorithms embed the salt, so no separate salt column is needed.
- Users are never hard-deleted — `status = deactivated` or `banned` is the correct mechanism, preserving financial and audit history.
- `password_reset_tokens` stores a hash of the token so a leaked DB dump can't be used to reset accounts directly.
