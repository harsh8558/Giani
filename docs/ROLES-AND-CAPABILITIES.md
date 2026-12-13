# Roles and Capabilities

Capabilities are strings `area.action`. Roles are named sets stored in the database. HQ can create roles without code changes. Wildcard `*` is reserved for Main Admin.

## Proposed catalogue (extend via the `new-capability` skill)
| Area | Capabilities |
|---|---|
| outlets | `outlet.view`, `outlet.create`, `outlet.edit`, `outlet.disable`, `owner.manage`, `device.view`, `device.revoke` |
| catalogue | `product.view`, `product.edit`, `pricing.view`, `pricing.edit`, `tax.edit` |
| inventory | `inventory.view`, `lot.view`, `lot.hold`, `lot.release`, `transfer.create`, `transfer.receive`, `count.view`, `count.approve`, `waste.create`, `waste.approve` |
| orders | `order.view`, `order.approve`, `payment.verify`, `order.pack`, `order.dispatch`, `grn.review` |
| finance | `invoice.view`, `creditnote.view`, `creditnote.approve`, `creditlimit.edit`, `reconciliation.view` |
| admin | `user.manage`, `role.manage`, `settings.edit`, `audit.view`, `report.view` |

## HQ role editor

User history requires both `user.manage` and `audit.view`. Role history requires both `role.manage` and `audit.view`. Each view includes only HQ create and update events for that record. Actor and role names are resolved from current records. Older setup entries can contain fewer fields. User filters cover role and phone availability. Role filters cover assignment and capability, including Main Admin's wildcard.

Manage Roles requires `role.manage`. History also requires `audit.view`. Main Admin is protected. The seven tabs group the existing catalogue for display. Read Only keeps just the available View actions in the visible rows. Select All and Clear also apply only to visible rows in the current tab. Saving retains selections on the other tabs. The directory counts all assigned users, including inactive accounts.

## Outlet-side (not capability roles, fixed per outlet)
| Role | Can |
|---|---|
| Owner | Everything for their outlets; manage staff, PINs, devices; approve counts and refunds |
| Manager | Billing; unlock counter; approve discounts/refunds within limits; submit counts |
| Cashier | Billing; hold/resume; no refunds or large discounts without approval |

Per-PIN overrides (e.g. allow refunds) are stored on the staff record.
