# Domain Rules (authoritative — ask before changing)

## 1. Inventory ledger
- Table `stock_movements`: id, outletId (or HQ location), itemId, lotId, qty (signed Decimal), type, reason, refType, refId, createdBy, createdAt.
- Types: `RECEIPT`, `SALE`, `SALE_RETURN`, `WASTE`, `TRANSFER_OUT`, `TRANSFER_IN`, `COUNT_ADJUST`, `OPENING`.
- Movements are append-only. Corrections are new opposite movements.
- On-hand = SUM(qty) per (location, item, lot). A cached balance table is allowed only if updated in the same transaction and verifiable against the ledger by a job.
- Stock may not go negative unless a setting explicitly allows it per outlet.

## 2. Lots and expiry (FEFO)
- Every receipt creates or increments a lot with `expiryDate`.
- Picking/selling takes the earliest-expiry sellable lot first.
- Lot states: `AVAILABLE`, `ON_HOLD`, `EXPIRED`, `QUARANTINE`. Only `AVAILABLE` and not-past-expiry lots are sellable.
- A hold on a lot applies network-wide (all outlets holding that lot).
- Expiry alert thresholds are settings (days). Colours: expired/<=7d red, <=30d amber, else green (proposed; confirm).

## 3. Invoices and credit notes
- Statuses: `DRAFT` -> `ISSUED` -> (`PAID` | `PARTIALLY_PAID` | `VOID` via credit note).
- Once `ISSUED`: no edits. Numbers sequential per series; no reuse.
- A credit note references the original invoice, needs approval (capability `credit_note.approve`), and creates matching stock movements when goods return.
- Prices on an issued document are snapshots; later price changes never alter them.

## 4. Money and tax
- Integer paise for money. Round once per line using the helper in `packages/utils`, document the rule there.
- GST: CGST+SGST for intra-state, IGST for inter-state. Price groups can be tax-inclusive or tax-exclusive.
- Whether HQ invoices need e-invoicing is an open decision (see DECISIONS.md).

## 5. Franchise order state machine
`PENDING_APPROVAL` -> `APPROVED_AWAITING_PAYMENT` -> `PAYMENT_PENDING_VERIFICATION` -> `READY_TO_PACK` -> `PACKED` -> `DISPATCHED` -> `DELIVERED_PENDING_GRN` -> `GRN_SUBMITTED` -> `GRN_DONE`.
Side exits: `REJECTED`, `CANCELLED`. Credit-limit outlets may skip the payment states (rule: confirm).
Each transition: allowed from-states table, required capability, audit entry, notification, tests.

## 6. Approvals
One shared mechanism: `approval_requests` (type, refId, requestedBy, status, decidedBy, reason). Types: order, payment, GRN difference, credit note, stock-count difference, POS discount/refund override.

## 7. POS
- **Device binding:** owner password login -> device record. One active device per counter.
- **Staff:** roles Owner, Manager, Cashier. PIN is 6 digits, unique within an outlet, lockout after repeated failures.
- **Session:** counter must be opened with a cash float (online). Sales blocked when closed. Closing needs a counted cash amount; a difference needs a remark; unsynced bills or held bills block closing.
- **Bill-number blocks:** server reserves contiguous ranges per device (e.g. 500). The device consumes numbers locally. Unused numbers are recorded as skipped. Whether gaps are acceptable for GST must be confirmed with the accountant (open decision).
- **Idempotency:** every sale has `clientUuid` (unique). Sync returns existing result for a duplicate.
- **Refunds** reference the original sale; a discount above the cashier limit or any refund needs manager/owner PIN.
- **Loyalty:** earn per spend, redeem with caps (max percent of bill, daily and monthly award limits). All values are settings, not constants.
- **Z-report:** totals by tax, payment mode, discounts, refunds, cash expected vs counted.

## 8. Stock count
Blind count (counter does not see expected quantity until submitted). Differences go to approval; stock is adjusted via `COUNT_ADJUST` movements only after approval.

## 9. Audit
Audit rows: actor, outlet, action, entity, entityId, before/after JSON, ip/device, timestamp. Append-only.
