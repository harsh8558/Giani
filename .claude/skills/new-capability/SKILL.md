---
name: new-capability
description: Add a new permission (capability) and wire it through backend guard, seed data, role defaults and UI. Use when a new action needs access control or when the user mentions roles, permissions, who-can-do-what.
---

# Add a capability

1. Name it `area.action` (lowercase). Check `docs/ROLES-AND-CAPABILITIES.md` for an existing one first.
2. Add it to the capability catalogue in `packages/types` and the seed in `packages/database/prisma/seed.ts` (idempotent).
3. Guard the endpoint(s) with `@Requires('area.action')`.
4. Decide default roles that get it; update the seed, never grant it implicitly to everyone.
5. Gate the UI element with the same capability string.
6. Tests: allowed role succeeds, role without it gets 403, wildcard role succeeds.
7. Append it to `docs/ROLES-AND-CAPABILITIES.md`.

If the new capability changes what an existing role can do, tell the user before applying it.
