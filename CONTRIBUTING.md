# Contributing to the Colombo Quality Camp website

Thank you for helping. This is a volunteer community project, and contributions of every size are welcome: fixing a typo, adding a session recording, improving accessibility or building a feature.

By taking part you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Two kinds of contribution

**Content** (most contributions): a speaker, an event or knowledge sharing session, a recording, a photo, a correction. You edit small YAML files under `src/content/` and need no programming experience. The [content guide in the README](README.md#content-management-guide) explains every file.

**Code**: pages, components, styles, tests, build and workflows.

Not sure where to start, or do not want to edit files yourself? [Open an issue](../../issues/new/choose) using one of the forms and a maintainer will pick it up.

## The rules that matter most

This site speaks for a quality engineering community, so it has to be right.

1. **Publish only what is confirmed.** No guessed dates, titles, prices, numbers or biographies. If something is unknown, leave it out; the site hides missing information by design.
2. **Give the source.** Every factual change adds or updates a row in [SOURCES.md](SOURCES.md).
3. **Ask people first.** Add someone's photo, name, biography or profile link only with their agreement. Say so in your pull request.
4. **Only use images you may use.** Your own, or ones the owner has allowed the community to publish. No AI-generated pictures of real people or of CQC events.

## Workflow

1. **Fork** the repository (maintainers may create a branch instead) and clone it.
2. **Create a branch** from `main`, named for the change:
   - `content/add-speaker-jane-perera`
   - `feat/event-search`
   - `fix/mobile-menu-focus`
   - `chore/update-dependencies`
3. **Set up** (Node.js 22.23 or newer):

   ```bash
   npm install
   npm run dev   # http://localhost:4321
   ```

4. **Make the change.** Keep it to one topic; unrelated clean-ups belong in their own pull request.
5. **Check it:**

   ```bash
   npm run verify   # type-check, lint, format check, build and all tests
   ```

   First time only: `npx playwright install chromium`. For a content-only change, `npm run check && npm run build` is the minimum. `npm run format` fixes formatting for you.

6. **Commit** with a short imperative subject: `Add Quality Week 2027 dates`.
7. **Open a pull request** into `main` and fill in the template.

## What happens to your pull request

- The **CI** workflow runs type checking, linting, the format check, a production build and the full test suite. It must pass before a merge.
- A **maintainer reviews and approves** it; one approval is required before a merge. Content changes are checked against their source; code changes are checked for accessibility and tests.
- Pull requests are **squash-merged**, so your change lands as a single commit.
- After the merge, the team preview at <https://chamalasela.github.io/cqc/> updates within a few minutes.

Direct pushes to `main` are not accepted, including from maintainers.

## Code guidelines

- Content lives in `src/content/`; pages should not hard-code facts.
- Use the colour and font tokens in `src/styles/global.css`, not raw hex values.
- Accessibility target is WCAG 2.2 AA. Check your change with the keyboard alone, and at phone width.
- Change behaviour → add or update a test in `tests/`.
- Do not skip or loosen a failing check. If you believe the check is wrong, explain why in the pull request.
- Keep client-side JavaScript to a minimum.

## Using AI tools

AI coding tools are welcome. The rules they must follow are in [AGENTS.md](AGENTS.md), which Claude Code, GitHub Copilot and most other tools read automatically. Step-by-step recipes for common tasks are in `.claude/skills/`.

You remain responsible for anything you submit:

- Read and understand the change before opening the pull request.
- Verify every fact yourself. AI tools invent plausible details; this project does not accept them.
- Say in the pull request if an AI tool wrote or substantially shaped the change.

## Reporting problems

- A bug or an error in the content: [open an issue](../../issues/new/choose).
- A security or privacy concern, or a request to remove your photo or details: email <contact@colomboqualitycamp.com> instead of opening a public issue.

## Licence

Code contributions are licensed under the [MIT License](LICENSE). Content and images are not; see [LICENSE-CONTENT.md](LICENSE-CONTENT.md). By contributing content or images you confirm you have the right to share them for use on this website.
