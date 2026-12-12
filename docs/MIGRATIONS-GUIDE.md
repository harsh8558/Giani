# Migrations Guide

## Rules
1. Every schema change is a Prisma migration file in git. Never edit a merged migration.
2. Dev: `prisma migrate dev --name <verb_noun>`. Staging/prod: `prisma migrate deploy` in CI.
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
