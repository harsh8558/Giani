# Architecture

## Monorepo
```
apps/web   (/admin + /franchise)   apps/pos (/pos PWA)   apps/api (NestJS)
packages/ ui-admin | database | validators | types | api-client | utils
```
Turborepo runs build/lint/test per package with caching.

## Why these choices
- **One Next.js app for admin+franchise:** same UI, shared layout and session logic; role-guarded route groups.
- **Separate POS app:** different UI, offline requirements and release cadence.
- **NestJS:** capability guards, order/approval state machines, BullMQ jobs, enforced module structure as the team grows.
- **PostgreSQL:** transactions for stock and billing; row-level isolation by outlet.
- **Prisma:** typed client plus migration files in git.

## Tenancy and isolation
Single database, `outletId` on every outlet-owned table.
- Primary control: a Nest guard resolves the caller's allowed outlet ids and a Prisma extension injects the `outletId` filter.
- Defence in depth: Postgres row-level security using a per-transaction setting. Add after the primary control is working and tested.
- Cross-outlet endpoints are HQ-only and capability-gated.

## Authentication
- Password login (HQ, owners): short-lived access token + refresh token, argon2 password hashes.
- The portal uses same-origin HTTP-only cookies. POST to `/api/auth/login` with JSON fields `panel` (`admin` or `franchise`), `email`, and `password`. Send `X-Gianis-Request: 1` on login, refresh and logout. Access expires after 15 minutes. POST `/api/auth/refresh` rotates both cookies and renews the seven-day refresh period. POST `/api/auth/logout` revokes the current session.
- GET `/api/auth/me` returns the active account and its permissions. GET `/api/auth/outlets/:outletId` returns an enabled outlet for a linked owner or HQ with `outlet.view`. Session checks reload account status and permissions from PostgreSQL.
- Device binding: owner password login at /pos creates a `Device` record and a device credential stored on the device.
- PIN login: valid only from a bound device. 6-digit PINs have a small keyspace, so hashing alone is not protection. The real controls are device binding, per-device rate limiting, lockout, and audit logging.
- Single active device per counter: binding a new device revokes the old one.

## Authorization
Capability-based. Roles are named sets of capabilities stored in the database. See `ROLES-AND-CAPABILITIES.md`.

## POS offline
- Service worker caches the app shell. Menu, prices, staff list and PIN verifiers are downloaded at setup and refreshed on sync.
- Sales are written to IndexedDB first, then pushed to `POST /sync/sales` in order with idempotency keys.
- Each device holds a reserved bill-number block; see `DOMAIN-RULES.md`.

## Background jobs (BullMQ)
Expiry alerts, low-stock alerts, nightly outlet summaries, reconciliation, bulk imports. All jobs idempotent and retry-safe.

## Environments and deploy
Local (docker compose: Postgres, Redis) -> staging (copy of production-like data) -> production. CI: lint, typecheck, test, `prisma migrate deploy`, build, deploy. Nginx routes `/admin`, `/franchise` to web, `/pos` to pos, `/api` to api. Managed Postgres with daily backups and a tested restore.

## Feature flags
Simple `feature_flags` table keyed by flag + outlet or group, so features roll out to pilot outlets first.
