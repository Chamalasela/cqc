---
name: new-quality-week-edition
description: Announce a new Quality Week edition on the CQC website, or move an existing edition to its next stage (call for speakers, registration open, in progress, completed). Use when asked to update Quality Week dates, theme, registration, prices, stage or to start next year's edition.
---

# Announce or advance a Quality Week edition

Each edition is one file in `src/content/editions/<year>.yaml`. Its `stage` decides what the page may show; the rules are in `src/lib/edition.ts` and tested in `tests/unit/edition-stages.spec.ts`.

Official CQC announcements are the only authority for an upcoming edition. Do not add dates, a theme, prices, speakers or an agenda that the organizers have not confirmed.

## Stages

- `announcement` — "Coming soon". Nothing else required.
- `call-for-speakers` — requires `callForSpeakers.url`; the button hides itself after `deadline`.
- `registration-open` — requires `registration.local` and/or `registration.international`.
- `in-progress` — during the event; registration is hidden.
- `completed` — archive layout with speakers, sessions, recordings, press and sources.

## Move an edition forward

1. Edit the edition file: change `stage` and fill in only the confirmed fields (`theme`, `startDate`, `endDate`, `dailyStartTime`, `dailyEndTime`, `format`, `venue`, `days`).
2. For registration, give separate links and prices where they exist:

   ```yaml
   registration:
     local:
       url: https://example.com/register-lk
       price: { amount: 2000, currency: LKR }
     international:
       url: https://example.com/register
       price: { amount: 10, currency: USD }
   ```

3. Set `topicsConfirmed: true` only when the programme topics are official.
4. Update the matching file in `src/content/events/` with the same dates and registration status, and remove its `upcoming: true` line once it has a `startDate`.
5. Review the `faqs` in the edition file; answers about dates, cost and registration go stale at each stage.
6. Record the source in `SOURCES.md` and remove resolved items from `CONTENT-GAPS.md`.
7. Update `tests/e2e/quality-week.spec.ts`: the "announcement stage" tests describe the current state of the featured edition and must be rewritten to describe the new stage. Do not delete them.
8. Run `npm run verify`.

## Start next year's edition

1. Copy the current upcoming file to `<new year>.yaml`. Change `year` and `title`, set `stage: announcement`, and remove every date, theme, link, price and FAQ answer that belonged to the old year.
2. Set the previous edition to `stage: completed`, with `topicsConfirmed: true` if its topics were official.
3. Set `featuredEditionYear` in `src/content/site/config.yaml` to the new year. The header button, homepage feature and footer follow.
4. Add an event file for the new edition in `src/content/events/` with `upcoming: true`.
5. Update the year-specific tests (`tests/e2e/navigation.spec.ts`, `quality-week.spec.ts`, `community.spec.ts`, `events.spec.ts`) and run `npm run verify`.
