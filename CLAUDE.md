@AGENTS.md

## Claude Code notes
- Skills are in `.claude/skills/`, subagents in `.claude/agents/`.
- Prefer delegating to the matching subagent for backend, frontend, POS, database and review work.
- Use plan mode for anything touching stock, invoices, auth or migrations.
