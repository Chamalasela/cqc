# Claude Code instructions

The rules for this repository are in AGENTS.md, shared by every AI tool. Read and follow it.

@AGENTS.md

## Claude Code specifics

- Shared permissions are in `.claude/settings.json`. Personal overrides go in `.claude/settings.local.json`, which is not committed.
- Task recipes are in `.claude/skills/`; use the matching skill when asked to add a speaker, event, recording or Quality Week edition.
- Tests start their own preview server on port 4321. If that port is busy, run `PORT=4400 npm test`.
