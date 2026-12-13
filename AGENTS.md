# Gianis ERP — Agent Guide

Read this file first on every task. Nested `AGENTS.md` files in `apps/*` and `packages/*` add local rules.
Deep detail lives in `docs/`. Do not duplicate it here; link to it.

## What we are building
A multi-franchise ice-cream business system for one HQ and 300+ franchise outlets.

| Panel | URL | Who | Login |
|---|---|---|---|
| Admin | `/admin` | HQ team | email + password, capability-based roles |
| Franchise | `/franchise` | Franchise owner (may own several outlets) | email + password, created by HQ |
| POS | `/pos` | Owner binds a device once; cashiers/managers then use it | owner email+password to bind, then 6-digit PIN |

- `/franchise` is a management panel for the outlet. It is NOT a POS.
- `/admin` and `/franchise` share one design system. `/pos` has a completely different, touch-first UI and shares no UI components.
- **UI reference:** `reference/wireframe/`. The POS UI must follow `pos.html` closely. Admin/Franchise follow the wireframe's look, but their navigation comes from `docs/NAVIGATION.md`, not the wireframe. Read `docs/UI-REFERENCE.md` before any UI work. Design tokens: `docs/tokens/`.

## Stack (decided)
TypeScript everywhere. pnpm + Turborepo monorepo.
- `apps/web`: Next.js (App Router), Tailwind, shadcn/ui, TanStack Table, React Hook Form + Zod
- `apps/pos`: separate Next.js PWA, service worker, IndexedDB offline queue
- `apps/api`: NestJS, one module per business area
- `packages/database`: Prisma + PostgreSQL, versioned migrations
- Redis + BullMQ for jobs. Docker for deploy.
Full reasoning: `docs/ARCHITECTURE.md`. **Where every file goes: `docs/FOLDER-STRUCTURE.md`.**

## Non-negotiable rules
1. **Stock is a ledger.** Never update a quantity column directly. Insert a stock movement; stock = sum of movements. See `docs/DOMAIN-RULES.md`.
2. **Lots and FEFO.** Every unit belongs to a lot with an expiry date. Sell earliest expiry first. A lot on hold is never sellable.
3. **Invoices and credit notes are immutable once issued.** Fix mistakes with a credit note, never an edit.
4. **Every outlet-owned table has `outlet_id`.** Every query is scoped by the caller's allowed outlets. A franchise user must never see another outlet's data.
5. **Permissions are capabilities** (e.g. `order.approve`), checked server-side by a guard. Hiding a button in the UI is not security.
6. **Money is integer paise.** Quantities are Decimal. Use the shared helpers in `packages/utils`; never do float math on money.
7. **Schema changes only via Prisma migration files** committed to git. See `docs/MIGRATIONS-GUIDE.md`.
8. **Validation is shared.** Zod schemas live in `packages/validators` and are used by both forms and API.
9. **Write an audit-log entry** for every create/update/delete of business data and every approval.
10. **POS sales are idempotent.** Each sale carries a client-generated UUID; the server must dedupe.

## UI work
Before building any screen: read `docs/UI-REFERENCE.md`, use the token files in `docs/tokens/`, and look at the matching wireframe screen (screenshot or `grep` in `reference/wireframe/`). Rebuild in React; never copy wireframe code.

## Repo layout
`apps/{web,pos,api}` and `packages/{ui-admin,database,validators,types,api-client,utils,config}`. Full tree and placement rules: `docs/FOLDER-STRUCTURE.md`. Check it before creating any new file or folder.

## How to work
1. Read the relevant `docs/` file(s) and the current phase in `docs/ROADMAP.md`.
2. State a short plan before editing. Keep changes small and in one business area.
3. Use the matching skill in `.claude/skills/` (see the table below) when one applies.
4. Add or update tests with the change. Billing, stock, invoice and permission logic must have unit tests.
5. Run lint, typecheck and tests before declaring done.
6. Update the relevant doc, tick the roadmap item, and append an entry to `docs/PROGRESS.md` at the end of the session.

| Task | Skill |
|---|---|
| New backend module | `add-nest-module` |
| Schema change | `add-prisma-migration` |
| New admin/franchise screen | `add-admin-screen` |
| Anything that changes stock | `stock-ledger-change` |
| New permission | `new-capability` |
| POS offline / sync work | `pos-offline-sync` |

Specialist subagents are in `.claude/agents/`.

## Definition of done
- Behaviour matches `docs/PRD.md` and `docs/DOMAIN-RULES.md`
- During local development, put field changes in the original unmerged, local-only create migration. Use a new migration once merged or shared. Test against a disposable database.
- Capability guard and outlet scoping are present on every new endpoint
- Tests added; lint, typecheck, tests pass
- Docs and roadmap updated

## Ask the human before
- Changing any rule in `docs/DOMAIN-RULES.md` or an accepted item in `docs/DECISIONS.md`
- Anything listed under **Open decisions** in `docs/DECISIONS.md`
- Deleting data, resetting a local database, or touching production config
- Adding a new dependency that overlaps an existing one

## Never
- Run `prisma migrate reset` or `prisma db push` against any shared database
- Edit an already-merged migration file
- Commit secrets or `.env` files
- Store PINs or passwords in plain text, or log them
- Invent business rules. If the docs are silent, ask.
