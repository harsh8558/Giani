# Product Requirements

## Business
One HQ (which also manufactures) sells to 300+ franchise outlets. Outlets run a retail counter. Phase 1 covers outlet operations and HQ-to-franchise supply. Manufacturing and procurement are reserved for a later phase.

## Actors
| Actor | Panel | Notes |
|---|---|---|
| HQ user | /admin | Has one or more roles made of capabilities. "Main Admin" has all. |
| Franchise owner | /franchise, /pos | Created by HQ. May own several outlets. |
| Outlet manager | /pos (PIN) | Approves discounts, unlocks counter, approves some counts. Created by owner. |
| Cashier | /pos (PIN) | Billing only. Created by owner. |

## Core flows
1. **Onboarding:** HQ creates outlet + owner login -> owner signs in at /franchise -> owner creates staff and PINs -> owner binds a device at /pos.
2. **Supply:** Outlet places order -> HQ approves -> payment verified (or credit limit applies) -> HQ packs -> dispatches -> outlet confirms goods received (GRN) -> invoice issued -> HQ reviews GRN differences -> credit note if needed.
3. **Selling:** Cashier opens counter with cash float -> bills items (FEFO lots) -> holds/resumes bills -> refunds (with approval) -> closes counter with cash count -> Z-report.
4. **Stock control:** Waste log, stock counts (differences need approval), transfers, lot holds, expiry alerts, low-stock alerts.
5. **Reporting:** Outlet reports for owners; network reports for HQ; POS reconciliation (sales vs payments).

## Functional scope (phase 1)
- Outlets, owners, outlet groups, devices, staff PINs
- Roles and capabilities
- Catalogue, price lists (per outlet group), taxes (GST)
- Inventory ledger, lots, expiry, waste, stock count, transfers
- POS billing with offline mode, sessions, refunds, Z-report, loyalty, customers
- Franchise orders, packing, dispatch, GRN
- Invoices, credit notes, payments, credit limits
- Approvals inbox, audit log, notifications, reports

## Out of scope for now
Manufacturing (BOM, production plans, manufacturing orders), vendors and purchase orders, Tally sync, aggregator integrations. Leave module slots; do not build.

## Non-functional
- 300+ outlets, each with several staff; peak load is evening billing
- POS keeps selling through internet loss
- Admin/franchise UI is consistent and fast on lists of thousands of rows
- Later changes are routine: schema via migrations, settings via database, features via flags
