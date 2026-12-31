# Instructions for AI coding tools

This file is the single source of rules for any AI tool working in this repository (Claude Code, GitHub Copilot, Cursor, Codex and others). Human contributors: see [CONTRIBUTING.md](CONTRIBUTING.md), which says the same things at more length.

## What this project is

The website of Colombo Quality Camp (CQC), a volunteer software quality community from Sri Lanka, and its annual conference, Quality Week. It represents a quality engineering community, so correctness and accessibility matter more than speed.

Stack: Astro (static output), TypeScript strict, Tailwind CSS 4, Astro Content Collections, Playwright. No backend, no database.

## Rules that are never broken

1. **Never invent facts.** No made-up dates, prices, themes, speakers, job titles, biographies, quotes, attendee counts, country counts or ratings. If information is missing, leave the field out; the site is built to hide what is absent. Ask the contributor for the fact and its source.
2. **Every factual change has a source.** When you add or change a fact, add or update its row in [SOURCES.md](SOURCES.md). If something needs organizer confirmation, list it in [CONTENT-GAPS.md](CONTENT-GAPS.md).
3. **People need to have agreed.** Do not add a photo, name, biography or profile link of a person unless the contributor states that the person consented. Never generate or edit an image of a real person.
4. **No fake functionality.** No forms that pretend to submit, no placeholder links (`href="#"`), no "coming soon" buttons that do nothing.
5. **Do not push, merge or change repository settings.** Work on a branch, commit locally, and let the human open or update the pull request. Never commit directly to `main`.
6. **Do not weaken the checks.** Do not skip, delete or loosen a test, lint rule or schema to make a change pass. If a check is wrong, say so and explain why in the pull request.

## Where things go

- **Content** lives in YAML under `src/content/` and is validated by `src/content.config.ts`. Pages must not contain hard-coded facts about events, speakers or editions. Field-by-field guidance is in the [README content guide](README.md#content-management-guide).
- **Images** live under `src/assets/` (`brand/`, `partners/`, `team/`, `speakers/`, `events/`). Every picture in `src/assets/team/` appears on the About page automatically.
- **Logic** lives in `src/lib/`. `edition.ts` decides what a Quality Week page may show at each stage; change it only together with `tests/unit/edition-stages.spec.ts`.
- **Colours and fonts** are tokens at the top of `src/styles/global.css`. Use the token utilities (`bg-night`, `text-brand-ink`, `text-mint`). Do not hard-code hex values in components.
- **Links** between pages are written as root paths (`/about`). Do not add the `/cqc` preview prefix by hand; the build does that.

## How to work

1. Read the files you are about to change, and the matching tests.
2. Make the smallest change that does the job. Do not reformat or refactor unrelated files.
3. If you change behaviour, add or update a test in `tests/`.
4. Run the checks and fix what they find:

   ```bash
   npm run verify   # type-check, lint, format check, build, all tests
   ```

   For a content-only change, `npm run check && npm run build` is the minimum; say in the pull request which checks you ran.

5. Report honestly: what changed, what you ran, what passed, what you did not verify.

## Standards the tests enforce

- Accessibility: WCAG 2.2 AA is the target. Text on light backgrounds uses `text-ink`, `text-ink-soft` or `text-brand-ink`; the bright logo green and cyan are for dark backgrounds only. Every image has alt text, every control is keyboard reachable with a visible focus ring.
- One `h1` per page, headings never skip a level, unique page titles and descriptions.
- No console errors, no horizontal scrolling at 390, 820 and 1440 pixels wide, no broken internal links.
- Minimal client-side JavaScript. Prefer build-time rendering.

## Common tasks

Step-by-step recipes are in `.claude/skills/` (readable by any tool, not only Claude):

- `add-speaker` — publish a speaker
- `add-event` — add an event or knowledge sharing session
- `add-recording` — add a recording or other resource
- `new-quality-week-edition` — announce or advance a Quality Week edition

## Commit and pull request conventions

- Branch names: `content/…`, `feat/…`, `fix/…`, `chore/…`.
- Commit subject in the imperative, under 72 characters ("Add Quality Week 2027 dates").
- One topic per pull request. Fill in the pull request template, including the source and consent lines.
- If an AI tool wrote or substantially shaped the change, say so in the pull request description. The human who opens the pull request is responsible for it.
