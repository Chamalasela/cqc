---
name: add-recording
description: Add a conference recording, slide deck, article, tutorial or workshop material to the CQC resource library. Use when asked to add, upload or publish a recording or learning resource.
---

# Add a recording or other resource

Resources are YAML files in `src/content/resources/`. Only resources with a working public link are published.

## Before writing anything

1. Get the public link, the title, the year, and the type: `recording`, `slides`, `article`, `tutorial` or `workshop-material`.
2. **Check the link works.** For YouTube, request
   `https://www.youtube.com/oembed?format=json&url=<video url>`; a 200 response with a title means the video is public. For other links, open them. Do not add a link you could not verify; say so instead.

## Steps

1. Create the file, named after the content (`quality-week-2027-day-1.yaml`):

   ```yaml
   title: Quality Week 2027 — Day 1
   type: recording
   url: https://www.youtube.com/watch?v=VIDEO_ID
   youtubeId: VIDEO_ID # YouTube only; enables the inline player
   year: 2027
   description: One sentence about the content.
   speakers: [jane-perera] # optional, file names from src/content/speakers/
   topics: [test-automation] # optional, file names from src/content/topics/
   featured: false # true shows it on the homepage (the first three featured are shown)
   verifiedOn: 2027-03-01 # today's date, the day you checked the link
   ```

2. To show it on a Quality Week edition page, set `recording: <file name>` on the matching file in `src/content/sessions/` (create the session if needed, with `year`, `day`, `date`).
3. To show it on an event page, add it to that event's `resources:` list.
4. Add a row to the Recordings table in `SOURCES.md`.
5. Update the counts in `tests/e2e/resources.spec.ts` (the `RECORDINGS` list and per-year numbers), and in `tests/e2e/quality-week.spec.ts` if the edition's recording count changed.
6. Run `npm run verify`, then `npm run test:links` to check external links.
