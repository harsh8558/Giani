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
