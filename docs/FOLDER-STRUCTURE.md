# Folder Structure (authoritative — put new files where this says)

```
icecream-erp/
├── AGENTS.md  CLAUDE.md
├── .claude/{agents,skills,settings.json}
├── apps/
│   ├── web/                              # Next.js: /admin + /franchise
│   │   └── src/
│   │       ├── app/
│   │       │   ├── (auth)/login/
│   │       │   ├── admin/                # role-guarded
│   │       │   │   ├── dashboard/  approvals/
│   │       │   │   ├── outlets/          # outlets, owners, groups, devices
│   │       │   │   ├── catalogue/        # categories, products, price-lists, taxes
│   │       │   │   ├── inventory/        # stock, lots, transfers, stock-counts, waste
│   │       │   │   ├── orders/           # orders, packing, dispatch
│   │       │   │   ├── finance/          # invoices, credit-notes, payments, credit-limits, reconciliation
│   │       │   │   ├── reports/
│   │       │   │   └── settings/         # users-roles, general
│   │       │   └── franchise/            # role-guarded
│   │       │       ├── dashboard/
│   │       │       ├── inventory/        # stock, lots, reorder-levels
│   │       │       ├── order-stock/      # catalogue, cart, orders, goods-received
│   │       │       ├── waste-log/  stock-count/
│   │       │       ├── invoices/  credit-notes/  payments/
│   │       │       ├── staff/            # cashiers, managers, PINs
│   │       │       ├── devices/  customers/  reports/  settings/
│   │       ├── features/                 # per-screen logic, hooks, tables
│   │       └── lib/                      # session, api-client setup, guards
│   │
│   ├── pos/                              # Next.js PWA: /pos (own UI)
│   │   └── src/
│   │       ├── app/
│   │       │   ├── setup/                # owner login, choose outlet, prepare
│   │       │   ├── lock/                 # who's at the counter + PIN
│   │       │   ├── open-counter/
│   │       │   ├── billing/  held/  orders/  stock/  close/
│   │       ├── components/               # POS-only touch UI
│   │       ├── offline/                  # indexeddb, sync-queue, bill-blocks, service-worker
│   │       └── hardware/                 # receipt/KOT printer, barcode
│   │
│   └── api/                              # NestJS
│       ├── src/
│       │   ├── main.ts  app.module.ts
│       │   ├── common/                   # guards (requires, outlet-scope), decorators, filters, interceptors
│       │   ├── config/
│       │   ├── modules/
│       │   │   ├── auth/  rbac/  outlets/  owners/  devices/  staff-pins/
│       │   │   ├── products/  pricing/  taxes/
│       │   │   ├── inventory/            # ledger service
│       │   │   ├── lots/  transfers/  stock-count/  waste/
│       │   │   ├── orders/               # orders.machine.ts
│       │   │   ├── invoices/  credit-notes/  payments/  credit-limits/
│       │   │   ├── pos-sessions/  pos-sales/  bill-blocks/  sync/
│       │   │   ├── customers/  loyalty/
│       │   │   ├── approvals/  reports/  audit-log/  notifications/  settings/
│       │   └── jobs/                     # BullMQ: expiry-alerts, low-stock, nightly-reports
│       └── test/                         # API tests, e.g. login.test.ts and permissions.test.ts
│
├── packages/
│   ├── ui-admin/                         # design system for web ONLY (never used by pos)
│   ├── database/                         # prisma/{schema.prisma,migrations/,seed.ts}
│   ├── validators/                       # shared Zod schemas, one file per area
│   ├── types/                            # shared types, enums, capability catalogue
│   ├── api-client/                       # typed client used by web and pos
│   ├── utils/                            # money (paise), GST, FEFO, dates
│   └── config/                           # shared eslint, tsconfig, tailwind preset
│
├── docs/                                 # this folder (incl. UI-REFERENCE.md, tokens/)
├── reference/wireframe/                  # read-only wireframes; never imported or shipped
├── reference/screenshots/                # optional PNGs of wireframe screens
├── infra/                                # docker/, docker-compose.yml, nginx/
├── .github/workflows/                    # CI: lint, typecheck, test, migrate, deploy
├── turbo.json  pnpm-workspace.yaml  package.json  .env.example
```

## Placement rules
- New backend feature: new folder in `apps/api/src/modules/` (use `add-nest-module`).
- New shared validation: `packages/validators/<area>.ts`, imported by both web/pos and api.
- New shared admin UI piece: `packages/ui-admin`. POS UI pieces stay in `apps/pos/src/components`.
- Money, tax, FEFO or date logic: `packages/utils` only, never re-implemented in an app.
- Schema: only in `packages/database/prisma`.
- Reserved for later (do not create yet): modules for vendors, purchase-orders, boms, production, tally.
