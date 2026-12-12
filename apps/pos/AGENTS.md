# apps/pos (/pos PWA)

- **Follow `reference/wireframe/pos.html`** for screens, flow and behaviour, and use `docs/tokens/pos-tokens.css` as the style source of truth (light + dark). Read `docs/UI-REFERENCE.md` first. Rebuild as React; do not copy its code.
- Touch-first, large targets, works on a counter PC or tablet. Own component set in `src/components`. Never import from `packages/ui-admin`.
- Must keep selling when offline: sales go to the IndexedDB queue first, then sync.
- Each sale has a client UUID and uses a number from the device's reserved bill-number block.
- Opening and closing the counter require a connection. Billing does not.
- PIN screen: 6 digits, lockout messages come from the server; never reveal whether a PIN exists.
- Show sync state clearly (queued count, last sync, failures).
- See `docs/DOMAIN-RULES.md` sections on bill blocks and sync before changing anything here.
