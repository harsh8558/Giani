---
name: add-prisma-migration
description: Change the database schema safely with Prisma migrations and expand-contract. Use for any new table, column, index or constraint, any rename, or any data backfill.
---

# Add a Prisma migration

1. Read `docs/MIGRATIONS-GUIDE.md` and `docs/DATA-MODEL.md`.
2. Describe the change in plain language and classify it:
   - **Additive** (new table, nullable/defaulted column): proceed.
   - **Breaking** (rename, drop, type change, new NOT NULL on existing data): use expand-contract; split into separate releases and tell the user the plan first.
3. Edit `packages/database/prisma/schema.prisma`:
   - outlet-owned models get `outletId` and an index starting with it
   - encode business uniqueness with `@@unique`
4. Run `prisma migrate dev --name <verb_noun>`. Read the generated SQL; check for table rewrites or long locks.
5. Backfills run in batches, as a job or a separate migration.
6. Update seed, validators and `docs/DATA-MODEL.md`; add a row to the migrations change log.
7. Test on a copy of production-like data.

Never: edit a merged migration, run `migrate reset` or `db push` on a shared DB, or drop a column in the same release that stops using it.
