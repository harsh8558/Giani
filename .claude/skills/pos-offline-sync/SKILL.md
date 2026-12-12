---
name: pos-offline-sync
description: Build or change POS offline behaviour - IndexedDB queue, bill-number blocks, sync endpoint, idempotency, counter open/close. Use for anything in apps/pos/src/offline or the API sync and pos-sessions modules.
---

# POS offline and sync

Read the POS section of `docs/DOMAIN-RULES.md` and `apps/pos/AGENTS.md`.

Client:
1. A sale is written to IndexedDB first with `clientUuid`, bill number from the local block, and a full snapshot of prices and taxes.
2. The queue syncs in order when online; show queued count, last sync, and failures.
3. When the local block is near exhausted (e.g. 10% left) and online, request a new block.
4. Closing the counter requires a connection and an empty queue and no held bills.

Server (`POST /sync/sales`):
1. Idempotent on `clientUuid`: a duplicate returns the stored result.
2. Validate the device is bound and the PIN session was valid at sale time.
3. Re-run stock movements through the ledger service; if stock is insufficient, accept the sale (it already happened) and raise a stock-discrepancy alert rather than rejecting.
4. Record skipped bill numbers in the block.

Tests: offline sell then reload; duplicate sync; partial sync failure and retry; block exhaustion; two devices for one counter (old one revoked).
