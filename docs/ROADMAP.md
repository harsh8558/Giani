# Roadmap (tick items as they merge)

## Phase 0 — Repo and tooling
Implemented locally on 2026-12-12. See [the progress log](PROGRESS.md) for verification. Checkboxes track merged work.

- [ ] pnpm workspace + Turborepo, shared tsconfig/eslint/prettier
- [ ] Root scripts: `dev`, `infra:up`, `build`, `lint`, `typecheck`, `test`, `db:migrate:dev`, `db:migrate:deploy`, `db:seed`
- [ ] docker-compose with Postgres and Redis
- [ ] CI: lint, typecheck, test, migrate on a scratch DB
- [ ] One root `.env.example` shared by the apps and database tools
- [x] Local development reset shortcut `pnpm db:reset`

## Phase 1 — Foundation
Current priority is HQ. Complete its modules before building the dashboard, then resume franchise work.
Foundation schema implemented locally. See [the progress log](PROGRESS.md) for deployment status.
- [ ] Prisma schema: identity, outlets, devices, staff, roles, capabilities, audit log
- [x] First Main Admin account via `pnpm db:seed` (verified locally)
- [x] Auth module: password login, refresh, logout (verified locally)
- [ ] RBAC: `@Requires()` guard, outlet-scope guard, Prisma scoping extension
- [ ] Outlets + owners CRUD in /admin (owner login creation)
- [x] Separate HQ and owner sign-in pages at /admin and /franchise
- [x] HQ sidebar, menu search and header with account controls
- [x] Giani ERP web branding, blue themes and official logo on sign-in and HQ header
- [x] Persistent HQ navigation and loading skeletons for users and roles
- [x] Align HQ loading states with the actual tables, cards and role editor
- [x] Compact HQ sidebar, My Profile and Light, Dark or System appearance
- [ ] Outlet switcher in /franchise
- [ ] Staff and PIN management in /franchise
- [ ] Device binding and revoke
- [x] Users and roles screens in /admin/users
- [x] HQ role directory, permission editor and role history
- [x] Shared record history drawer and filters on HQ Users and Roles
- [x] Smooth History drawer opening with reduced-motion support
- [ ] Shared `ui-admin` layout, table, form, dialog components
- [ ] Audit log writer and viewer

## Phase 2 — Catalogue and inventory
- [ ] Categories, products, sizes/add-ons, taxes
- [ ] Price lists per outlet group
- [ ] Stock ledger, lots, FEFO picker (with tests)
- [ ] Stock on hand, lots and expiry screens (admin + franchise)
- [ ] Waste log, stock count with approval, transfers
- [ ] Expiry and low-stock alert jobs

## Phase 3 — POS
- [x] Match the POS wireframe to Giani web branding and unify numeric typography
- [ ] Setup flow (owner login, pick outlet, download data)
- [ ] PIN lock screen, counter lock/unlock
- [ ] Open counter, billing, held bills
- [ ] GST calculation (inclusive/exclusive groups), discounts with approval PIN
- [ ] Offline queue, bill-number blocks, sync endpoint with idempotency
- [ ] Refunds, customers and loyalty
- [ ] Close counter, Z-report, receipt/KOT printing

## Phase 4 — HQ to franchise supply
- [ ] Franchise order flow and state machine
- [ ] Approvals inbox
- [ ] Packing, dispatch, goods received (GRN) and difference review
- [ ] Invoices, credit notes, payments, credit limits
- [ ] POS reconciliation

## Phase 5 — Reports and hardening
- [ ] Outlet and network reports with export
- [ ] Dashboards
- [ ] Row-level security as defence in depth
- [ ] Load test with 300 outlets of synthetic data
- [ ] Backup/restore drill, runbook

## Later (needs decision O1/O6)
Manufacturing, procurement, Tally sync, aggregator integrations.
