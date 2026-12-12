---
name: stock-ledger-change
description: Implement or modify anything that changes stock quantities - sales, receipts, waste, transfers, stock counts, returns, lot holds. Use whenever code touches inventory, even if the request sounds simple.
---

# Change stock safely

Read `docs/DOMAIN-RULES.md` sections 1, 2 and 8 first.

Rules:
1. Never update a quantity column. Insert `stock_movements` rows via the ledger service.
2. Pick lots with the FEFO picker. Skip lots that are `ON_HOLD`, `QUARANTINE`, or past expiry.
3. A single business action = one DB transaction containing the document change and its movements.
4. Use the right movement type and fill `refType`/`refId` so every movement traces to a document.
5. Reversals are new opposite movements, never deletes.
6. Reject negative stock unless the outlet setting allows it.
7. If a cached balance exists, update it in the same transaction.

Tests required: quantity math, FEFO order across multiple lots, held/expired lot excluded, insufficient stock, rollback on failure, double-submit safety.
