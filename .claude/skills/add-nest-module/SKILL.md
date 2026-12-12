---
name: add-nest-module
description: Create a new NestJS business module in apps/api (controller, service, DTOs, guards, tests). Use whenever adding a backend feature area such as orders, invoices, waste, transfers or devices, even if the user just says "add an endpoint for X".
---

# Add a NestJS module

1. Read `apps/api/AGENTS.md` and the matching section of `docs/DOMAIN-RULES.md`.
2. Create `apps/api/src/modules/<area>/` with:
   - `<area>.module.ts`, `<area>.controller.ts`, `<area>.service.ts`
   - DTOs derived from Zod schemas in `packages/validators/<area>.ts` (create the schema first)
   - `<area>.service.spec.ts` (unit) and `<area>.e2e-spec.ts` (permission + isolation)
3. Every route: `@Requires('<capability>')` plus outlet scoping. If the capability does not exist, use the `new-capability` skill.
4. Put business rules in the service. If the entity has a lifecycle, add `<area>.machine.ts` with a transition table and a test for every legal and illegal transition.
5. Wrap multi-table writes in a single transaction. Anything affecting stock calls the ledger service (see `stock-ledger-change`).
6. Write an audit-log entry for create/update/delete and approvals.
7. Register the module in `app.module.ts`.
8. Run lint, typecheck, tests. Update `docs/ROADMAP.md`.

Checklist before finishing: capability on every route, outlet scoping tested with a second outlet, errors use typed codes, no business logic in the controller.
