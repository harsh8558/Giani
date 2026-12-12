# packages/database (Prisma)

- `schema.prisma` is the single source of truth. Migrations live in `prisma/migrations` and are append-only.
- Dev: `prisma migrate dev --name <verb_noun>`. CI/prod: `prisma migrate deploy`.
- Follow expand-contract for any breaking change (see `docs/MIGRATIONS-GUIDE.md`).
- Every outlet-owned model has `outletId` and an index starting with it.
- Use `@@unique` to enforce business uniqueness (e.g. PIN per outlet, invoice number per outlet series, sale client UUID).
- Seed data must be safe to run repeatedly.
