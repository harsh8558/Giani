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
