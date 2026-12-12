# How to use this kit with an AI coding agent

1. Create the repo and copy this kit's files to the root (keep the folder layout).
2. Open the repo in Claude Code (reads `CLAUDE.md` -> `AGENTS.md`) or Codex (reads `AGENTS.md`).
3. Read `docs/FOLDER-STRUCTURE.md` and `docs/ARCHITECTURE.md` so you know the layout and stack.
3a. Optional but recommended: add screenshots of the wireframe screens to `reference/screenshots/`.
3b. Answer the open decisions in `docs/DECISIONS.md` that block the phase you are starting.
4. Work one roadmap item at a time. Use the prompts below.

Full week-by-week plan and ready prompts: `docs/PROMPT-PLAYBOOK.md`. Session memory: `docs/PROGRESS.md`.

## Running Phase 0 locally

Run commands from the Git repository root, where `.github`, `apps`, and `pnpm-workspace.yaml` live together. Use Node 22.18 or later in the 22.x line, pnpm 10.32.1, and Docker Compose.

1. Run `pnpm install --frozen-lockfile`.
2. Copy the root `.env.example` to `.env` beside `pnpm-workspace.yaml`. This one file supplies settings for development, builds, migrations, and seeding. Shell and CI variables take precedence. Only `NEXT_PUBLIC_API_URL` is intended for browser code.
3. Run `pnpm dev` to start PostgreSQL and Redis on localhost. Turbo also starts any workspace with a dev script. The first application servers arrive in later phases.
4. Run `pnpm db:migrate:deploy` against the local database and `pnpm db:seed`. Phase 0 has no business tables or seed records. Use `pnpm db:migrate:dev --name <change>` when developing the first schema migration.
5. Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build`. To stop the services and keep the database volume, run `docker compose -f infra/docker-compose.yml down`.

## Starter prompts
**Phase 0:** "Read AGENTS.md and docs/ROADMAP.md. Do Phase 0. Show me the plan first, then implement. Do not start Phase 1."

**Phase 1 schema:** "Use the `add-prisma-migration` skill. Design the identity, outlet, device, staff and audit tables from docs/DATA-MODEL.md. Show me the proposed schema and wait for my approval before creating the migration."

**A feature:** "Implement roadmap item '<item>'. Read the matching docs, use the matching skill, add tests, and update the roadmap."

**Review:** "Use the code-reviewer agent on my last commit. Focus on outlet isolation, capability checks and ledger rules."

## Tips
- Keep tasks small: one module or one screen per session.
- Ask the agent to plan before coding for anything touching stock, billing or auth.
- When the agent asks about a business rule, answer it, then have it record the answer in `docs/DECISIONS.md`.
- Check your tool's current docs for where it looks for skills and agents; folders here follow Claude Code conventions. For Codex, `AGENTS.md` works as is, and skill files can be copied to the location your Codex version reads.
