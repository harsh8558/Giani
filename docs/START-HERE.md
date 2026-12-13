# How to use this kit with an AI coding agent

1. Create the repo and copy this kit's files to the root (keep the folder layout).
2. Open the repo in Claude Code (reads `CLAUDE.md` -> `AGENTS.md`) or Codex (reads `AGENTS.md`).
3. Read `docs/FOLDER-STRUCTURE.md` and `docs/ARCHITECTURE.md` so you know the layout and stack.
3a. Optional but recommended: add screenshots of the wireframe screens to `reference/screenshots/`.
3b. Answer the open decisions in `docs/DECISIONS.md` that block the phase you are starting.
4. Work one roadmap item at a time. Use the prompts below.

Full week-by-week plan and ready prompts: `docs/PROMPT-PLAYBOOK.md`. Session memory: `docs/PROGRESS.md`.

## Running Phase 0 locally

Run commands from the Git repository root, where `.github`, `apps`, and `pnpm-workspace.yaml` live together. Use Node 22.18 or later in the 22.x line and pnpm 10.32.1. Docker Compose is optional.

1. Run `pnpm install --frozen-lockfile`.
2. Copy the root `.env.example` to `.env` beside `pnpm-workspace.yaml`. This one file supplies settings for development, builds, migrations, and seeding. Shell and CI variables take precedence. Only `NEXT_PUBLIC_API_URL` is intended for browser code.
3. Choose your PostgreSQL connection in the root `.env`. For a new installation, generate a private `AUTH_SIGNING_KEY` once with `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"` and save the result in the ignored root `.env`. Run `pnpm dev` to start the API on localhost port 3001.
   - **Local PostgreSQL:** Set `DATABASE_URL` to your running server and database. To switch between existing databases on that server, change the name after the final slash and restart the dev process. Redis is only needed for background jobs.
   - **Docker:** Keep the example's active URLs and run `pnpm infra:up` before `pnpm dev`. This starts PostgreSQL and Redis and waits for both to be healthy. The default host ports 5432 and 6379 must be free.
4. Run `pnpm db:migrate:deploy` against the local database. For the first HQ account, temporarily set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the ignored root `.env` or your shell. Quote passwords containing spaces or `#`. Run `pnpm db:seed` and clear both values after setup. The seed skips databases with an existing HQ account and works without Redis. Both fields can stay empty when setup is unnecessary.
5. Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build`. To stop the services and keep the database volume, run `docker compose -f infra/docker-compose.yml down`.

## Signing in locally

With `pnpm dev` running, open [HQ Admin](http://127.0.0.1:3000/admin) or [Franchise](http://127.0.0.1:3000/franchise). Use the HQ credentials chosen during setup or an existing owner account. In HQ, search the menu or choose a link under its section heading. Open the account menu in the header to sign out. Module links become available as their screens are added.

Open [Users & Roles](http://127.0.0.1:3000/admin/users) from Administration. Use Manage Roles to define permissions before assigning roles to a new HQ user. Inactive users cannot sign in.

### Reset a disposable local database

From the project root, run `pnpm db:reset`. Check the database and schema before confirming. This erases all data in the target schema and reapplies migrations. To recreate Main Admin, configure the two admin values in step 4 and run `pnpm db:seed` separately.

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
