---
name: add-speaker
description: Publish a speaker on the CQC website, or add a new appearance to an existing speaker. Use when asked to add, update or publish a speaker, a speaker portrait or a speaker's talk.
---

# Add or update a speaker

Speakers are YAML files in `src/content/speakers/`. The file name becomes the URL (`jane-perera.yaml` → `/speakers/jane-perera`).

## Before writing anything, get these from the contributor

- Full name as it should be displayed.
- Which Quality Week year (or event) they spoke at or are confirmed for.
- Job title and organization **as of that year**. Leave out if not known.
- Session title, or the talk subject if the exact title is not known.
- The source of the information (announcement, press article, the speaker themselves).
- For a portrait, biography or LinkedIn link: confirmation that the speaker approved it.

Do not fill any gap with a guess. Missing optional fields are simply omitted.

## Steps

1. Check whether the speaker already exists: search `src/content/speakers/` for the name. If they do, add a new entry under `appearances` instead of creating a second file. Never overwrite an older year's job title.
2. Create or edit the file:

   ```yaml
   name: Jane Perera
   portrait: ../../assets/speakers/jane-perera.jpg # only with the speaker's approval
   locality: local # local | international — only when verified
   country: Sri Lanka # optional
   bio: Short biography approved by the speaker. # optional
   linkedin: https://www.linkedin.com/in/example # optional
   appearances:
     - year: 2027
       jobTitle: QA Lead
       organization: Example Ltd
       sessionTitle: The exact session title # or `subject:` when only the topic is known
       topics: [test-automation] # file names from src/content/topics/
       confirmedUpcoming: true # required to show them on an edition that has not happened yet
   ```

3. If a portrait was supplied, save it in `src/assets/speakers/` using the same slug as the file.
4. Add a row to `SOURCES.md` under the matching Quality Week year.
5. If the speaker belongs to a session with a recording, add their slug to `speakers:` in the matching `src/content/sessions/` and `src/content/resources/` files.
6. Update the tests that count speakers: `TOTAL` in `tests/e2e/speakers.spec.ts`, and the per-year counts in `tests/e2e/speakers.spec.ts` and `tests/e2e/quality-week.spec.ts`.
7. Run `npm run verify`.

## Check before finishing

- A speaker for an upcoming edition appears on that edition's page only with `confirmedUpcoming: true`. Set it only when the organizers have confirmed them.
- The speaker page shows no "undefined" and no empty sections.
