# Migrations Guide

## Rules
1. Every schema change is a Prisma migration file in git. Never edit a merged migration.
2. During local development, update the table's original create migration for field changes while it is unmerged and local-only. For new tables or changes to shared or merged migrations, create a new migration with `prisma migrate dev --name <verb_noun>`. Staging/prod use `prisma migrate deploy` in CI.
3. Never run `migrate reset` or `db push` on a shared database.
4. Review the generated SQL before committing.

## Expand-contract for breaking changes
1. **Expand:** add new column/table (nullable or defaulted). Deploy.
2. **Dual-write / backfill:** code writes both; backfill old rows in batches (as a job or a separate migration).
3. **Switch reads** to the new column. Deploy.
4. **Contract:** drop the old column in a later release.

## Checklist per migration
- [ ] Safe on a table with millions of rows (no long locks; index creation planned)
- [ ] Rollback plan written in the PR
- [ ] Tested on a copy of production-like data
- [ ] Seed and tests updated
- [ ] `docs/DATA-MODEL.md` updated if the shape changed

## Change log
Record each migration here with date, reason, and any manual steps.
| Date | Migration | Reason | Notes |
|---|---|---|---|
| 2026-12-13 | 20261213000000_create_users | HQ users and franchise owners | Optional phone for HQ accounts |
| 2026-12-13 | 20261213000001_create_outlets_and_owner_links | Outlets and ownership | Additive |
| 2026-12-13 | 20261213000002_create_roles_and_permissions | HQ roles and capabilities | Includes optional role description |
| 2026-12-13 | 20261213000003_create_outlet_staff | Outlet operators and PINs | Additive |
| 2026-12-13 | 20261213000004_create_pos_counters_and_devices | Counters and device binding | Additive |
| 2026-12-13 | 20261213000005_create_pos_operator_sessions | One active operator per outlet | Additive |
| 2026-12-13 | 20261213000006_create_refresh_tokens | Portal refresh tokens | Additive |
| 2026-12-13 | 20261213000007_create_audit_logs | Append-only audit history | Additive |
