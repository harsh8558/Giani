# Navigation (source of truth)

The wireframe's sidebar is NOT the navigation to build. For look and feel and POS screen flow see `UI-REFERENCE.md`.

## /admin
Use direct links under section headings. The dashboard follows the HQ modules. Only Users & Roles is live at this stage.

- Operations — Approvals, Outlets, Outlet Groups, Orders, Packing, Dispatch, GRN Review
- Finance — Receivables, Taxes, Payment Terms
- Reports — Inventory, Activity Log, Notification Log
- Administration — [Users & Roles](/admin/users), Fleet (reserved), Locations, Operation Types, Settings
- Outlet access — Owners, Devices
- Billing — Invoices, Credit Notes, Payments, Credit Limits, POS Reconciliation, Reports
- Catalogue — Categories, Products, Price Lists
- Inventory — Stock on Hand, Lots and Expiry, Transfers, Stock Counts, Waste Log

From Users & Roles, Manage Roles opens `/admin/users/roles`. Choose New Role at `/admin/users/roles/new` or edit an existing role at `/admin/users/roles/{id}`.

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
