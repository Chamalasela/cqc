# GitHub Copilot instructions

Follow the rules in [AGENTS.md](../AGENTS.md) at the root of this repository. It is the single source of instructions for every AI tool; do not duplicate its content here.

The points that matter most:

- Never invent facts about events, speakers, dates, prices or statistics. Leave missing fields out.
- Content goes in YAML under `src/content/`, validated by `src/content.config.ts`.
- Record the source of every factual change in `SOURCES.md`.
- Use the colour tokens from `src/styles/global.css`; no hard-coded hex values.
- Run `npm run verify` before proposing a change, and never weaken a test or lint rule to make it pass.
