---
name: add-event
description: Add an event to the CQC website - a knowledge sharing session, webinar, workshop, meetup, training session or conference - or update its registration details. Use when asked to add, list or update an event or session.
---

# Add or update an event

Events are YAML files in `src/content/events/`. The file name becomes the URL (`contract-testing-session.yaml` → `/events/contract-testing-session`).

## Before writing anything, get these from the contributor

- Title and a one or two sentence description.
- Type: `conference`, `knowledge-sharing`, `webinar`, `workshop`, `meetup`, `training` or `leadership-forum`.
- Theme and tagline, if the event has them (`theme:`, `tagline:`; both optional).
- Date (and end date for multi-day events), start and end time. Times are Sri Lanka time unless told otherwise.
- Format: `online`, `in-person` or `hybrid`, and the venue or platform if public.
- Speakers, if any, and whether each already has a file in `src/content/speakers/`.
- Registration link, if registration is open.
- Recording or slides links for past events.
- Where the information comes from.

Never invent a date, time, venue or link. If the date is not confirmed, leave the date fields out and set `upcoming: true`. For a past event whose exact day is not recorded, give `month: '2018-12'` instead of `startDate`.

For presenters who are not Quality Week speakers, list them under `presenters:` (`name`, optional `jobTitle` and `organization`) instead of creating speaker files.

## Steps

1. Create the file:

   ```yaml
   title: Knowledge Sharing Session — Contract Testing
   type: knowledge-sharing
   description: One or two sentences shown on cards and the event page.
   startDate: 2027-05-14
   startTime: '18:00' # 24-hour, quoted
   endTime: '19:30'
   format: online
   venue: Microsoft Teams # optional
   registrationStatus: open # not-open | open | closed | not-required | invite-only
   registrationUrl: https://example.com/register # required when status is "open"
   speakers: [jane-perera] # optional
   resources: [contract-testing-recording] # optional, file names from src/content/resources/
   ```

2. For speakers who do not have a file yet, follow the `add-speaker` skill.
3. For recordings or slides, follow the `add-recording` skill, then list them under `resources:`.
4. Add a row to `SOURCES.md`.
5. Update the tests that count events in `tests/e2e/events.spec.ts` (totals for upcoming, past and per type).
6. Run `npm run verify`.

## What happens automatically

- The event is sorted into "Upcoming" or "Past" by its date at build time.
- A calendar download appears for every event with a `startDate`.
- A register button appears only when the event is upcoming, `registrationStatus` is `open` and `registrationUrl` is set.
