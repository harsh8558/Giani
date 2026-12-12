# Roadmap (tick items as they merge)

## Phase 0 — Repo and tooling
Implemented locally on 2026-12-12. See [the progress log](PROGRESS.md) for verification. Checkboxes track merged work.

- [ ] pnpm workspace + Turborepo, shared tsconfig/eslint/prettier
- [ ] Root scripts: `dev`, `build`, `lint`, `typecheck`, `test`, `db:migrate:dev`, `db:migrate:deploy`, `db:seed`
- [ ] docker-compose with Postgres and Redis
- [ ] CI: lint, typecheck, test, migrate on a scratch DB
- [ ] One root `.env.example` shared by the apps and database tools

## Phase 1 — Foundation
- [ ] Prisma schema: identity, outlets, devices, staff, roles, capabilities, audit log
- [ ] Auth module: password login, refresh, logout
- [ ] RBAC: `@Requires()` guard, outlet-scope guard, Prisma scoping extension
- [ ] Outlets + owners CRUD in /admin (owner login creation)
- [ ] Owner login and outlet switcher in /franchise
- [ ] Staff and PIN management in /franchise
- [ ] Device binding and revoke
- [ ] Users and roles screens in /admin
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
