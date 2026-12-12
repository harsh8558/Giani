# Navigation (source of truth)

The wireframe's sidebar is NOT the navigation to build. For look and feel and POS screen flow see `UI-REFERENCE.md`.

## /admin
- Dashboard, Approvals
- Outlets: Outlets, Owners, Outlet Groups, Devices
- Catalogue: Categories, Products, Price Lists, Taxes
- Inventory: Stock on Hand, Lots and Expiry, Transfers, Stock Counts, Waste Log
- Orders: Franchise Orders, Packing, Dispatch
- Finance: Invoices, Credit Notes, Payments, Credit Limits, POS Reconciliation
- Reports
- Settings: Users and Roles, General

## /franchise
- Dashboard (outlet switcher for multi-outlet owners)
- Inventory: Stock, Lots and Expiry, Reorder Levels
- Order Stock: Catalogue, Cart, My Orders, Goods Received
- Waste Log, Stock Count
- Invoices, Credit Notes, Payments
- Staff (cashiers, managers, PIN create/reset/disable)
- Devices (bound counters, revoke)
- Customers
- Reports, Settings

## /pos
Setup (once) -> Lock screen (pick name + 6-digit PIN) -> Open Counter -> tabs: Billing, Held, Orders (sales/refunds), Stock (blind count), Close (cash count + Z-report).

## Reserved for later (do not build yet)
Admin: Vendors, Purchase Orders, Bills of Material, Production Plan, Manufacturing Orders, Forecasting, Fleet, Tally Sync.
