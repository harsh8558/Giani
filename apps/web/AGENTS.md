# apps/web (/admin and /franchise)

- Look and feel follows the wireframe (`docs/UI-REFERENCE.md`, tokens in `docs/tokens/admin-tokens.css`); navigation follows `docs/NAVIGATION.md`, never the wireframe sidebar.
- Routes live under `src/app/admin/**` and `src/app/franchise/**`, each guarded by role/capability.
- Use only components from `packages/ui-admin`. If something is missing, add it there so both panels stay consistent. No one-off styling.
- Every list screen: server-side pagination, search, filters, CSV export, empty and loading states.
- Every form: React Hook Form + shared Zod schema from `packages/validators`.
- Franchise screens must work for an owner with several outlets (outlet switcher state comes from the session, never from a client-editable field alone; the API re-checks).
- Never import from `apps/pos`.
