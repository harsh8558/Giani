# Prompt Playbook (8–10 week build, testing included)

## Rules for every session
1. One roadmap item per session. Start a fresh session for each item; the repo docs carry the memory.
2. Always: plan first, you approve, then code. Use plan mode for stock, billing, auth, migrations.
3. One git branch per item. Merge only after tests and review pass.
4. Every session ends by updating `docs/PROGRESS.md` and ticking `docs/ROADMAP.md`.

## Reusable prompts

**Session start**
> Read AGENTS.md, docs/ROADMAP.md and the last entry in docs/PROGRESS.md. We are working on: "<roadmap item>". Read the docs relevant to it. Give me a short plan (files to create/change, tests, risks, questions). Do not write code until I approve.

**After approval**
> Implement the approved plan. Use the matching skill. Write tests alongside the code. Run lint, typecheck and tests. Then summarise what changed and what you did not verify.

**Review (new session or the code-reviewer agent)**
> Use the code-reviewer agent on the diff of this branch against main. Focus on outlet isolation, capability checks, ledger rules, immutable documents, migration safety. List blocking issues first.

**QA**
> Use the qa-tester agent on "<feature>". Try to break it: other-outlet access, missing capability, negative stock, expired or held lots, duplicate POS sync, illegal state transitions. Add regression tests for anything you find.

**Session end**
> Append an entry to docs/PROGRESS.md using its template, tick finished items in docs/ROADMAP.md, and list anything that should become a new row in docs/DECISIONS.md.

**Bug**
> Bug: <what happened, steps, expected>. First write a failing test that reproduces it. Then fix it. Then run the full test suite for the affected module.

**Client change request (later)**
> Use the product-analyst agent. Change request: "<text>". Tell me which docs, modules, migrations and screens it touches, edge cases, and open questions. Do not write code yet.

## Week 0 (2–3 days): prepare
- Answer decisions O1, O2, O3, O5, O7 in `docs/DECISIONS.md`. Ask your accountant about O3 and O4.
- Add wireframe screenshots to `reference/screenshots/`.
- Create the git repo, put the kit at the root, commit.
- Install Node LTS, pnpm, Docker. Open the repo in your agent.

## Phase 0 (week 1): repo, tooling, test setup
> Do Phase 0 from docs/ROADMAP.md. Also set up testing: unit tests for api and packages (Jest or Vitest, propose one), API e2e tests with a real test Postgres in Docker, Playwright for web and pos. Add a CI workflow that runs lint, typecheck, unit, e2e. Show the plan first. Record the testing choices in docs/DECISIONS.md.

## Phase 1 (weeks 1–2): foundation
1. Schema: "Use the db-migrations agent. Design identity, outlets, owners (many-to-many with outlets), counters, devices, staff, roles, capabilities, audit log from docs/DATA-MODEL.md. Show me the proposed schema in plain language and wait."
2. Auth: "Build the auth module: password login, refresh, logout, argon2 hashing, rate limiting. Tests included."
3. RBAC: "Build the @Requires guard, the outlet-scope guard and the Prisma scoping extension. Write e2e tests proving user A cannot touch outlet B's data on every endpoint that exists."
4. Outlets and owners: "Build outlets + owners module and the /admin screens, including creating an owner login."
5. UI kit: "Build the packages/ui-admin foundation (layout, sidebar, data table, form fields, dialog, status chip) from docs/tokens/admin-tokens.css and the wireframe look."
6. Franchise: "Build owner login, outlet switcher, staff and PIN management, devices screen."

## Phase 2 (weeks 3–4): catalogue and inventory
1. "Catalogue module and screens: categories, products, sizes/add-ons, taxes, price lists per outlet group."
2. "Stock ledger service and FEFO picker with the stock-ledger-change skill. Heavy unit tests: multiple lots, held, expired, insufficient stock, rollback."
3. "Lots and expiry screens (admin and franchise) and expiry/low-stock jobs."
4. "Waste log, stock count with approval, transfers."
5. QA pass on the whole phase with the qa-tester agent.

## Phase 3 (weeks 5–6): POS
1. "Device setup flow, outlet choose, preparing counter, PIN lock screen. Match pos.html. Use docs/tokens/pos-tokens.css."
2. "Open counter, billing screen, held bills, GST calculation, discounts with approval PIN."
3. "Offline queue, bill-number blocks, POST /sync/sales with idempotency. Use the pos-offline-sync skill. Playwright tests: go offline, sell, reload, reconnect, no duplicates, nothing lost."
4. "Refunds, customers, loyalty, close counter, Z-report, receipt printing."
5. QA pass. Test on a real counter device and printer before moving on.

## Phase 4 (weeks 7–8): supply and finance
1. "Franchise order state machine with a full transition test table, then the order screens in both panels."
2. "Approvals inbox, packing, dispatch, goods received and difference review."
3. "Invoices (immutable, sequential), credit notes with approval, payments, credit limits."
4. "POS reconciliation."
5. QA pass, then an end-to-end scenario test: order -> approve -> pack -> dispatch -> GRN -> invoice -> sale at POS -> Z-report -> reconciliation.

## Phase 5 (weeks 9–10): reports, hardening, pilot
- "Outlet and network reports with export, then dashboards."
- "Add row-level security as defence in depth and prove isolation with tests."
- "Generate synthetic data for 300 outlets and run a load test (k6) on billing, sync and report endpoints; fix the slowest queries."
- "Write the backup/restore runbook and deployment runbook."
- Pilot with 3–5 real outlets for at least a week before rolling out. Fix what they find.

## Weekly routine (you)
- Monday: pick the week's roadmap items, check open decisions.
- Daily: review each plan before approving; review each diff before merging; run the app yourself.
- Friday: run the full test suite, a qa-tester pass, demo to yourself or the client, update PROGRESS.md.
