# Decisions

## Accepted
| # | Decision | Reason |
|---|---|---|
| D1 | TypeScript monorepo: Next.js (web, pos) + NestJS + Prisma + PostgreSQL | One language, shared types and validation |
| D2 | `/admin` + `/franchise` in one app; `/pos` separate | Same UI vs completely different UI |
| D3 | Capability-based RBAC for HQ | Wireframe needs fine-grained approvals |
| D4 | Stock as append-only ledger with lots/FEFO | Audit trail, expiry control |
| D5 | Single DB with `outletId` scoping | Simpler than 300 databases |
| D6 | One owner can own many outlets | Seen in wireframe data |
| D7 | Franchises order stock from HQ inside the system | Core supply flow |
| D8 | Money in integer paise | Avoid float errors |
| D9 | Wireframe is a feature reference; navigation follows `NAVIGATION.md` | Owner instruction |
| D10 | Keep one `.env.example` at the workspace root | Developers configure shared values once for the apps and database tools |
| D11 | Each outlet has one POS counter and at most one active POS operator session across all devices. Multiple cashiers can be registered. A cashier, manager or owner can operate the counter. | Confirmed on 2026-12-13. Outlet staff share the counter across shifts. |

## Open decisions (agents must ask before assuming)
| # | Question | Affects |
|---|---|---|
| O1 | Is manufacturing/procurement in phase 1? Current plan: no. | Scope, schema |
| O2 | Resolved by D11 on 2026-12-13. | POS sessions and device model |
| O3 | Does HQ->franchise invoicing need GST e-invoicing? (ask accountant) | Invoice module |
| O4 | Are gaps in bill-number blocks acceptable for GST? (ask accountant) | POS numbering |
| O5 | Credit-limit outlets: may they skip payment-verification states? | Order state machine |
| O6 | Tally sync and Swiggy/Zomato integration: real requirement or placeholder? | Later phases |
| O7 | Who approves outlet stock-count differences: owner in /franchise, HQ, or both? | Approvals, nav |
| O8 | Exact expiry alert thresholds and colours | Lots UI, jobs |
| O9 | Hosting target and data-residency needs | Infra |
| O10 | Which payment gateways/UPI at POS, if any | POS payments |

## How to add a decision
Append a row with the next number, status, reason, and date. Do not delete rows; mark superseded.
