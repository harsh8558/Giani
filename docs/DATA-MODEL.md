# Data Model Outline (not the schema — design the Prisma schema from this)

**Identity:** User (HQ), Owner, OwnerOutlet (many-to-many), StaffMember (outletId, role, pinHash, pinLookup, status), Role, Capability, RoleCapability, UserRole, Device (outletId, counterId, status, boundBy), Session/RefreshToken.

**Outlets:** Outlet, OutletGroup, Counter, OutletSetting, FeatureFlag.

**Catalogue:** Category, Product, ProductVariant/Size, AddOn, PriceList, PriceListItem (per outlet group), Tax, PosMenuItem, PosCharge.

**Inventory:** Location, Lot (itemId, expiryDate, status), StockMovement (ledger), StockBalance (cache, optional), Transfer + TransferLine, WasteEntry, StockCount + StockCountLine.

**Orders:** FranchiseOrder + Line, OrderEvent (transition history), Packing, Dispatch, Grn + GrnLine.

**Finance:** Invoice + Line, CreditNote + Line, Payment, CreditLimit, ReconciliationEntry.

**POS:** PosSession (cash drawer), Sale + SaleLine + SalePayment, Refund, HeldBill, BillBlock, Customer, LoyaltyLedger, ZReport.

**Platform:** ApprovalRequest, AuditLog, Notification, Setting.

Key constraints to model with unique indexes: PIN per outlet (via lookup hash), invoice number per series, Sale.clientUuid, BillBlock ranges non-overlapping per outlet series.

## Phase 1 foundation

HQ roles have a unique name and an optional description. Role history uses the existing Role audit snapshots.

HQ users have an optional phone number. The directory derives the last login from the latest successful User login audit event. Initials represent each user in the photo column.

The first eight migrations implement the identity and authorization tables above, outlet groups, outlets, counters, devices, operator sessions and audit logs. The outlet key identifies its single counter. PostgreSQL partial unique indexes allow one current device binding and one open operator login per outlet while retaining history. An operator login is separate from the later cash-drawer session. Composite foreign keys keep staff, owner bindings and devices within the same outlet. Audit history rejects updates, deletes and truncation.
