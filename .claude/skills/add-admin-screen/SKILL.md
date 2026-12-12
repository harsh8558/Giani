---
name: add-admin-screen
description: Add a list, detail or form screen to the /admin or /franchise panel using the shared ui-admin design system. Use for any new page in apps/web, including tables, filters, forms and dialogs.
---

# Add an admin/franchise screen

1. Check `docs/NAVIGATION.md` for where it belongs; add the nav item if new.
2. Route under `apps/web/src/app/admin/...` or `.../franchise/...` with the correct role/capability guard.
3. Build only from `packages/ui-admin`. If a component is missing, add it there first.
4. List screens: server-side pagination, search, filters, sortable columns, CSV export, loading and empty states.
5. Forms: React Hook Form + Zod schema from `packages/validators`; show field errors from the API's typed error codes.
6. Fetch through `packages/api-client`; never hand-write fetch URLs in components.
7. Franchise screens: work for multi-outlet owners; rely on the session's selected outlet and let the API re-check.
8. Hide actions the user lacks the capability for, knowing the API enforces them.
9. Check desktop and tablet widths. Update `docs/ROADMAP.md`.
