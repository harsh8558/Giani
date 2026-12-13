# Progress Log (agents: append an entry at the end of every session)

Template:
## YYYY-MM-DD — <roadmap item>
- Done:
- Not done / blocked:
- Decisions made (also add to DECISIONS.md):
- Tests run and result:
- Next session should start with:

---

## 2026-12-12 — Phase 0 repository and tooling

- Added the pnpm workspace and lockfile, Turbo tasks, shared TypeScript, ESLint and Prettier settings, app environment examples, local PostgreSQL and Redis services, and the GitHub Actions scratch-database workflow.
- Verified the frozen install, lint, typecheck, two shared-configuration tests, build, seed command and Compose configuration. Prisma's deploy command succeeded on a fresh local PostgreSQL 18 cluster and found no pending migrations.
- Docker Desktop's service was stopped and the engine did not respond, so local container startup remains unverified. The GitHub-hosted workflow awaits its first run.
- Use the local setup instructions in START-HERE.md. Check off Phase 0 after merge.

## 2026-12-12 — Shared local environment

- Consolidated the four example files into one root `.env.example` and updated the setup guide and roadmap.
- Verified that Prisma receives settings from the root `.env` and that a shell variable overrides the file. Lint, typecheck, both tests, build, and seed passed.

## 2026-12-12 — Repository layout

- Moved the workspace alongside `.github` at the Git root and updated CI and the local setup guide. Reinstalled dependencies from the frozen lockfile and ran lint, typecheck, tests, build, and seed from the new root.

## 2026-12-12 — Optional Docker infrastructure

- Separated workspace startup from the optional PostgreSQL and Redis containers. Documented local database selection in the root environment example and setup guide.
- Verified Docker-independent startup, lint, typecheck, three tests and Compose configuration. Phase 0 currently has no app dev tasks. Live database connections and container startup were not tested.

## 2026-12-13 — POS operator sessions

- Recorded D11 to resolve O2 for the Phase 1 design. Each outlet can register multiple cashiers and has one active POS operator at a time.

## 2026-12-13 — Foundation migration

- Created the 15 foundation tables. Applied the migration to a PostgreSQL 19 scratch database. Verified the constraints with two outlets on an isolated PostgreSQL 18 instance, including operator handoff, cross-outlet rejection and append-only audit history.
- Lint, typecheck, tests and build passed. Local gianis_erp deployment was deferred when PostgreSQL 19 reported insufficient disk space.

## 2026-12-13 — Named database migrations

- Split the unpublished schema into eight migrations beginning with create_users. Verified all eight with Prisma on a fresh PostgreSQL 18 database and ran the POS and audit constraints, lint, typecheck and tests. The local gianis_erp deployment is pending free space on C:.

## 2026-12-13 — Local database deployment

- Applied all eight migrations to gianis_erp on localhost:5433. Verified all 15 ERP tables and the Prisma migration history table in the public schema.

## 2026-12-13 — First Main Admin account

- Added transactional HQ bootstrap with Argon2id, the reserved wildcard role and audit entries. Local setup awaits the user's credentials.
- Verified first creation, password preservation, changed-email retries and audit records in a temporary isolated PostgreSQL schema. Lint, typecheck, build and tests passed.

## 2026-12-13 — Local Main Admin setup

- Ran the seeder on local gianis_erp. Verified the enabled account, password match, Main Admin wildcard and audit entry. Cleared both temporary setup values from the local environment file.

## 2026-12-13 — HQ and franchise authentication API

- Added password login, rotating refresh sessions, logout, current account and scoped outlet reads. Generated a local signing key in the ignored environment file.
- Lint, typecheck, build and unit tests passed. HTTP tests in a disposable PostgreSQL schema covered both panels, outlet isolation, concurrent refresh, disabled users and logout. Verified pnpm dev and the unauthenticated 401 response. Browser login screens and general Prisma outlet scoping remain pending.

## 2026-12-13 — API test layout

- Moved login and permission checks to apps/api/test and separated test output from the application build. All three API tests passed with an isolated database schema. Workspace lint, typecheck, test and build passed.

## 2026-12-13 — Shared login screens

- Connected /admin and /franchise to same-origin API routes. Verified login, reload and logout with temporary HQ and owner accounts in Chrome at 1366px and 768px. Build, lint, typecheck and tests passed. Verified both local routes with pnpm dev. Account summary is available while dashboards and outlet switching remain pending.

## 2026-12-13 — Separate sign-in pages

- Removed the panel selector and verified each route shows its own heading and form in Chrome. Lint, typecheck and tests passed.

## 2026-12-13 — Login form polish

- Centered the sign-in headings and shortened the admin heading. Verified a single working password toggle in Edge. Lint, typecheck and tests passed.

## 2026-12-13 — HQ navigation

- Added a collapsible HQ sidebar, menu search, tablet drawer and header with account controls and an empty notifications panel. Dashboard and franchise work are deferred.
- Verified desktop and tablet controls in Edge with a simulated HQ profile. Workspace lint, typecheck and tests passed.

## 2026-12-13 — HQ account and appearance

- Added compact navigation, a read-only profile and per-account browser theme preferences. Verified menu expansion, profile display, saved appearance, system changes and tablet navigation in Edge. API profile checks, lint, typecheck and tests passed.

## 2026-12-13 — Compact account menu and sidebar motion

- Reduced account menu spacing and animated sidebar expansion and collapse with reduced-motion support. Verified both directions and the menu in Edge. Lint, typecheck and tests passed.

## 2026-12-13 — HQ Users & Roles

- Added direct sidebar links under section headings and a searchable HQ directory. Added optional phone numbers, role permissions, account status updates and audit records. Applied the phone migration locally.
- Verified role and user creation, deactivation, inactive results and tablet navigation in Chrome using temporary records. Lint, typecheck, tests and web build passed.

## 2026-12-13 — Local development migrations

- Folded the optional HQ phone into the original unmerged create_users migration. Documented the local development convention. Fresh deployment and repeated seed checks passed in an isolated schema, along with database lint and typecheck. The existing local Main Admin was preserved.

## 2026-12-13 — Local reset shortcut

- Added pnpm db:reset with local URL checks and interactive confirmation. Seeding remains separate. Verified help output and remote target rejection. Lint, typecheck and tests passed. No database reset was performed.

## 2026-12-13 — HQ scroll boundaries

- Matched the viewport background to the HQ theme and contained vertical scrolling. Chrome checked Light, Dark and System backgrounds and repeated wheel input at both ends of the sidebar and main panel. The header stayed at the top. Lint, typecheck and tests passed.

## 2026-12-13 — HQ role management

- Replaced role popups with directory and editor pages. Added descriptions in the local create migration and applied only the additive column locally. Added permission tabs, bulk selection, assigned counts, export, search, filters and audit history.
- Verified API tests using a temporary schema, lint, typecheck and tests. Chrome passed create, edit, tab selection, history and navigation at desktop and tablet sizes.

## 2026-12-13 — HQ page transitions

- Moved the session and HQ shell to a shared layout. Added themed skeletons for Users, role lists and the permission editor. Chrome tests with simulated fast and slow responses verified one document load, header identity, collapsed sidebar state, browser Back and reduced motion. Lint, typecheck and tests passed.

## 2026-12-13 — HQ skeleton alignment

- Reused the destination controls and real table columns for route and data loading. Compared 132 element bounds across Users, Roles and Edit Role at desktop and tablet widths in Chrome with delayed sample data. All matched. Verified hidden email stays hidden while searching. Lint, typecheck and tests passed.

## 2026-12-13 — Shared history and directory filters

- Added a shared timeline drawer, filter popover and page controls to HQ Users and Roles. Restricted record history to the relevant management and audit permissions. No schema changes.
- Verified before/after fields, permissions, filter combinations and reset in API and Chrome tests on disposable data. Checked tablet and desktop layouts, dark mode, expansion and Escape. Lint, typecheck and tests passed.

## 2026-12-13 — History drawer motion

- Added a 280 ms slide-in and 220 ms backdrop fade. Chrome verified opening, final position, Escape and reduced motion on Users and Roles. Lint, typecheck and tests passed.

## 2026-12-13 — Giani ERP web branding

- Added the official local Giani logo to both web sign-in screens, the HQ header and favicon. Updated web title and blue theme tokens. Verified logo decoding, title, theme colours and mobile header fit in Chrome. Lint, typecheck and tests passed.

## 2026-12-13 POS wireframe branding

Applied the web logo and blue palette to the counter and lock screens. The wireframe loads the POS token stylesheet directly and uses Inter with tabular digits across billing, receipts and keypad screens.

Corrected misencoded currency symbols and separators across the POS wireframe and added a regression check for the opening float and last closing summary.

Updated the POS wireframe bill and KOT print headers to use the requested lowercase spelling `gaini`.
