# apps/web (/admin and /franchise)

- Look and feel follows the wireframe (`docs/UI-REFERENCE.md`, tokens in `docs/tokens/admin-tokens.css`); navigation follows `docs/NAVIGATION.md`, never the wireframe sidebar.
- Routes live under `src/app/admin/**` and `src/app/franchise/**`, each guarded by role/capability.
- Use only components from `packages/ui-admin`. If something is missing, add it there so both panels stay consistent. No one-off styling.
- Every list screen: server-side pagination, search, filters, CSV export, empty and loading states.
- Every form: React Hook Form + shared Zod schema from `packages/validators`.
- Franchise screens must work for an owner with several outlets (outlet switcher state comes from the session, never from a client-editable field alone; the API re-checks).
- Never import from `apps/pos`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
