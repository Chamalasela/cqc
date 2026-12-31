# Colombo Quality Camp website

The permanent digital home of [Colombo Quality Camp](https://www.linkedin.com/company/colombo-quality-camp) (CQC), a software quality engineering community from Sri Lanka, and of its annual conference, Quality Week.

It is a static site: fast, cheap to host, no database, no backend. Organizers update it by editing small text files.

- [Quick start](#quick-start)
- [Commands](#commands)
- [How the project is organized](#how-the-project-is-organized)
- [Content management guide](#content-management-guide)
- [Design system](#design-system)
- [Quality checks](#quality-checks)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [Related documents](#related-documents)

## Quick start

You need [Node.js](https://nodejs.org) 22.23 or newer.

```bash
npm install
npm run dev          # http://localhost:4321, reloads as you edit
```

## Commands

| Command              | What it does                                                              |
| -------------------- | ------------------------------------------------------------------------- |
| `npm run dev`        | Local development server                                                  |
| `npm run build`      | Production build into `dist/` (also validates all content)                |
| `npm run preview`    | Serve the production build locally                                        |
| `npm run check`      | Type-check and validate content against the schemas                       |
| `npm run lint`       | ESLint (TypeScript, Astro, accessibility rules)                           |
| `npm run format`     | Format everything with Prettier (`format:check` only reports)             |
| `npm test`           | Playwright tests against the production build (run `npm run build` first) |
| `npm run test:links` | Check that every external link on the site still resolves                 |
| `npm run logo`       | Rebuild the header logo and favicons from the logo artwork                |
| `npm run og`         | Regenerate the social sharing image `public/og-default.png`               |
| `npm run verify`     | Everything CI runs: check, lint, format check, build, tests               |

First time running tests on a machine: `npx playwright install chromium`. Tests start their own preview server on port 4321; if that port is busy (for example `npm run dev` is running), use another one: `PORT=4400 npm test`.

## How the project is organized

```
src/
  content/            ← ALL editable content (YAML files). Start here.
    site/config.yaml    contact email, social links, featured edition, homepage facts
    editions/           one file per Quality Week year
    events/             conferences, webinars, workshops, meetups, training
    speakers/           one file per speaker
    sessions/           individual sessions / conference days
    resources/          recordings, slides, articles, tutorials, workshop materials
    topics/             the areas of focus
    partners/           partners
    press/              press coverage
  content.config.ts   the schema for every collection (validation rules)
  assets/             images that get optimized (speaker portraits, logos, event photos)
  components/         reusable interface pieces
  layouts/            the page shell: <head>, SEO, header, footer
  lib/                logic: edition stages, dates, calendar files, structured data
  pages/              one file per route
  scripts/filter.ts   the small script behind search and filters
  styles/global.css   design tokens (colours, fonts) and shared styles
public/               files served as-is (favicon, sharing image)
tests/                Playwright tests: e2e/, unit/, external/
```

Built with [Astro](https://astro.build) (static output), TypeScript in strict mode, Tailwind CSS, Astro Content Collections, Lucide icons and Playwright.

### Routes

`/`, `/about`, `/quality-week`, `/quality-week/[year]`, `/events`, `/events/[slug]`, `/events/[slug].ics`, `/speakers`, `/speakers/[slug]`, `/resources`, `/get-involved`, `/contact`, plus `/404`, `/robots.txt` and `/sitemap-index.xml`.

Dynamic pages are generated from content: add a file and the page, navigation links, sitemap entry and filters appear on the next build.

## Content management guide

**The golden rule: publish only what is confirmed.** The site is built so that missing information is simply not shown. Never fill a field with a guess. Record where facts came from in [SOURCES.md](SOURCES.md).

Every content file is checked when the site builds. If a required field is missing or a link is malformed, the build fails with a message naming the file and field, and nothing broken goes live.

File names become URLs: `src/content/speakers/jane-perera.yaml` becomes `/speakers/jane-perera`. Use lowercase letters, numbers and hyphens.

### Update contact details and social links

Edit `src/content/site/config.yaml`. The email, LinkedIn, YouTube and Facebook links there feed the header, footer, contact page, Get Involved page and structured data.

### Announce or update a Quality Week edition

Each edition is one file in `src/content/editions/`, for example `2027.yaml`. The `stage` field controls what the page shows:

| `stage`             | The page shows                                                       | Also required                                |
| ------------------- | -------------------------------------------------------------------- | -------------------------------------------- |
| `announcement`      | "Coming soon". No registration, prices or speaker call.              | —                                            |
| `call-for-speakers` | An "Apply to speak" button (hidden automatically after the deadline) | `callForSpeakers.url`                        |
| `registration-open` | Registration buttons and prices                                      | `registration.local` and/or `.international` |
| `in-progress`       | "Happening now"; registration hidden                                 | —                                            |
| `completed`         | Archive layout: speakers, sessions, recordings, press, sources       | —                                            |

Other things appear only when their fields are filled in:

- **Dates and daily times** → `startDate`, `endDate`, `dailyStartTime`, `dailyEndTime`. Once a future `startDate` exists, a days-to-go countdown and Event structured data appear. Times are in `Asia/Colombo` unless `timezone` says otherwise.
- **Theme** → `theme`.
- **Subject areas** → `topics`. They are labelled "suggested" until you set `topicsConfirmed: true`.
- **Registration** → separate links for Sri Lankan and international attendees, each with an optional price:

  ```yaml
  stage: registration-open
  registration:
    local:
      url: https://example.com/register-lk
      price: { amount: 2000, currency: LKR }
    international:
      url: https://example.com/register
      price: { amount: 10, currency: USD }
  ```

- **Speakers** → see below. For an edition that has not happened yet, a speaker is listed only if their entry for that year has `confirmedUpcoming: true`.
- **Agenda** → add files in `src/content/sessions/` with `year`, `date`, `startTime`.

**To start a new edition** (say 2028): copy `2027.yaml` to `2028.yaml`, change `year` and `title`, set `stage: announcement`, clear anything unconfirmed, then set `featuredEditionYear: 2028` in `site/config.yaml`. The header button, homepage feature and footer update themselves. Set the previous edition to `stage: completed`.

### Add an event

Create `src/content/events/your-event.yaml`:

```yaml
title: Knowledge Sharing Session — Contract Testing
type: knowledge-sharing # conference | knowledge-sharing | webinar | workshop | meetup | training | leadership-forum
description: One or two sentences shown on cards and the event page.
startDate: 2027-05-14
startTime: '18:00' # 24-hour, in the event timezone (default Asia/Colombo)
endTime: '20:00'
format: online # online | in-person | hybrid
venue: Zoom # optional
registrationStatus: open # not-open | open | closed | not-required | invite-only
registrationUrl: https://example.com/register # required when status is "open"
speakers: [jane-perera] # file names from src/content/speakers/
```

- Events move from "Upcoming" to "Past" on the first build after their last day. See [Keeping dates fresh](#keeping-dates-fresh).
- Every event with a `startDate` gets a "Download calendar file" button automatically.
- If the date is not confirmed, leave the date fields out and add `upcoming: true`.
- For a past event whose exact day is not recorded, give `month: '2018-12'` instead of `startDate`. The page shows "December 2018" and offers no calendar file.
- `presenters:` lists people who presented but have no page in the speakers directory (`name`, optional `jobTitle` and `organization`). The directory is for Quality Week speakers; use `speakers:` for those.
- Optional: `image` + `imageAlt` (put the file in `src/assets/events/`), `agenda`, `resources`, `details`, `edition`.

### Update a registration link

- A Quality Week edition: `registration` in `src/content/editions/<year>.yaml`.
- Any other event: `registrationUrl` and `registrationStatus` in its file under `src/content/events/`.

### Publish a speaker

Create `src/content/speakers/firstname-lastname.yaml`:

```yaml
name: Jane Perera
portrait: ../../assets/speakers/jane-perera.jpg # optional; initials are shown without it
locality: local # optional: local | international — only when verified
country: Sri Lanka # optional
bio: A short biography approved by the speaker. # optional
linkedin: https://www.linkedin.com/in/example # optional
appearances:
  - year: 2027
    jobTitle: QA Lead # as it should appear for that year
    organization: Example Ltd
    sessionTitle: The exact session title # or `subject:` if only the topic is known
    topics: [test-automation] # file names from src/content/topics/
    confirmedUpcoming: true # needed to show them on an upcoming edition
```

Use only portraits the speaker has approved. Job titles are stored per year on purpose: do not update an old year when someone changes jobs, add a new appearance instead.

### Upload a conference recording (or any resource)

1. Upload the video to the CQC YouTube channel.
2. Create `src/content/resources/quality-week-2027-day-1.yaml`:

   ```yaml
   title: Quality Week 2027 — Day 1
   type: recording # recording | slides | article | tutorial | workshop-material
   url: https://www.youtube.com/watch?v=VIDEO_ID
   youtubeId: VIDEO_ID # enables the inline player
   year: 2027
   description: One sentence about the content.
   speakers: [jane-perera] # optional
   topics: [test-automation] # optional
   featured: true # optional: show on the homepage (first three)
   verifiedOn: 2027-03-01 # the day you checked the link works
   ```

3. Optionally link it from a session (`recording: quality-week-2027-day-1` in a `sessions/` file) so it appears on the edition page.

### Add a team member, partner or press article

- **Team photos**: drop image files (JPG, PNG, WebP) into `src/assets/team/`. Every picture in that folder appears automatically on the About page photo wall, in file-name order, with no names or titles. No other file needs editing. Pictures are cropped to a square from the top, so head-and-shoulders or small-group shots work best; prefix file names with numbers (`01-…`, `02-…`) to control the order. The section stays hidden while the folder is empty. Publish people's photos only with their consent.
- **Partner** (`src/content/partners/`): `name`, `tier`, `description`, `url`, optional `logo` (put approved artwork in `src/assets/partners/`). Reference partners from an edition's `partners` list.
- **Press** (`src/content/press/`): `title`, `publication`, `url`, `date`, `year`. Articles appear on the matching edition page.

### Where images are stored

All images live in the project, under `src/assets/`, and are resized and compressed automatically when the site builds:

| Folder                 | What goes there                                         |
| ---------------------- | ------------------------------------------------------- |
| `src/assets/brand/`    | CQC logo (original artwork and the cut-out badge)       |
| `src/assets/partners/` | Partner logos, for example `99x.png`                    |
| `src/assets/team/`     | Team photo wall (shown automatically on the About page) |
| `src/assets/speakers/` | Speaker portraits                                       |
| `src/assets/events/`   | Event photos and banners                                |
| `public/`              | Favicon, home-screen icon and the social sharing image  |

Team photos appear as soon as they are in the folder. Other images appear only when a content file points to them (for example `portrait:` in a speaker file, or `logo:` in a partner file).

### Update the logo

The logo artwork lives in `src/assets/brand/cqc-logo-original.png` (the badge on its dark blue square). `npm run logo` cuts the badge out of that background and writes the transparent `cqc-logo.png` used in the header and footer, plus `public/favicon.png` and `public/apple-touch-icon.png`. Then run `npm run og` to refresh the sharing image.

To change the logo, replace the original file and run both commands. If the new artwork has a different shape, adjust the outline at the top of `scripts/prepare-logo.mjs`, or supply a transparent PNG or SVG and use it directly in `src/components/Wordmark.astro`.

### Keeping dates fresh

Because the site is static, "upcoming or past" is decided when the site is built. Either rebuild after each event, or set up a daily scheduled rebuild with a deploy hook from your host (Vercel, Netlify and Cloudflare Pages all offer one).

## Design system

The palette is taken from the CQC logo: a green-to-cyan badge on deep navy. Brand tokens live at the top of `src/styles/global.css`:

| Token       | Value     | Use                                         |
| ----------- | --------- | ------------------------------------------- |
| `night`     | `#050F2E` | Dark sections, header, footer               |
| `navy`      | `#0A1D63` | Raised surfaces on dark                     |
| `royal`     | `#1437C8` | Blue glow behind dark heroes                |
| `mint`      | `#22F0A8` | Logo green: accents on dark, gradient start |
| `cyan`      | `#01CFFB` | Logo cyan: gradient end                     |
| `brand`     | `#00B894` | Accents and large graphics on light         |
| `brand-ink` | `#04706B` | Teal for text and links on light            |
| `haze`      | `#B9CDF3` | Secondary text on dark                      |
| `mist`      | `#EAF7FB` | Light aqua sections                         |
| `paper`     | `#F6F8FC` | Default light background                    |
| `ink`       | `#0B1437` | Body text                                   |

The logo's bright green and cyan are too light to read as text on white, so `brand-ink` is the accent colour for text and links on light backgrounds. Primary buttons on dark sections use the green-to-cyan gradient with navy text.

Headings use Space Grotesk and body text uses Inter. Both are self-hosted through Fontsource, so no request goes to Google Fonts.

## Quality checks

`npm test` runs the whole suite on desktop (1440px) plus pure-logic unit tests. Tests whose result can change with screen size (navigation, layout, accessibility) are tagged `@responsive` and also run on tablet (820px) and mobile (Pixel 7); content is the same at every size, so content tests run once. Per-page checks run for every page on desktop and for one page per layout on the smaller sizes. It covers:

- Main and mobile navigation, skip link, footer.
- Every Quality Week edition page, and the rules for each lifecycle stage (registration, prices in LKR/USD, countdown, speaker call).
- Event filtering, upcoming/past separation, registration visibility, calendar (.ics) downloads.
- Speaker search and filters, profiles, initials fallback.
- Resource filters and the privacy-enhanced video player.
- Contact details, Get Involved pathways, absence of fake forms.
- On every page: no console errors, no failed requests, no horizontal scroll, no broken images, no placeholder links, heading order, unique titles and descriptions.
- No broken internal links across the whole site.
- A guard against unverified statistics (attendee counts, country counts, ratings).
- Automated accessibility checks with axe-core (WCAG 2.0/2.1/2.2 A and AA rules) on every page.
- SEO: robots.txt, sitemap, canonical URLs, Open Graph, Organization and Event structured data.

Automated accessibility tools find only some problems. Passing axe-core is not a claim of WCAG 2.2 AA conformance; a manual review with a screen reader and keyboard is still recommended before launch.

GitHub Actions (`.github/workflows/ci.yml`) runs type checking, linting, the format check, the production build and the tests on every push to `main` and every pull request. The external link check runs weekly and on demand, and does not block merges.

## Deployment

The build output is plain static files in `dist/`. Settings are the same on every host:

| Setting          | Value                                      |
| ---------------- | ------------------------------------------ |
| Build command    | `npm run build`                            |
| Output directory | `dist`                                     |
| Node version     | 22 or newer (24 recommended)               |
| Environment      | `SITE_URL=https://your-domain` (see below) |

`SITE_URL` sets canonical URLs, the sitemap, sharing metadata and calendar links. It defaults to `https://colomboqualitycamp.com`; set it if the site is served from a different address.

- **Vercel**: import the repository. Astro is detected automatically. Add `SITE_URL` under Project → Settings → Environment Variables.
- **Netlify**: import the repository, set the build command and publish directory above, add `SITE_URL` under Site configuration → Environment variables.
- **Cloudflare Pages**: create a Pages project from the repository, choose the Astro preset, add `SITE_URL` and `NODE_VERSION=24` under Settings → Environment variables.

### Team preview on GitHub Pages

Every push to `main` also publishes a preview at <https://chamalasela.github.io/cqc/> through `.github/workflows/pages.yml`. It is for the team to review changes, not the production site:

- It is built with `BASE_PATH=/cqc`, because GitHub Pages serves the site from a sub-folder. A build step rewrites internal links to match (see `astro.config.mjs`). On a real domain, leave `BASE_PATH` unset.
- Its `robots.txt` blocks search engines, so the preview does not compete with the real site.
- To run it by hand: GitHub → Actions → "Preview on GitHub Pages" → Run workflow.

After the first deployment: point the domain at the host, confirm `https://your-domain/robots.txt` and `/sitemap-index.xml` show the right address, and submit the sitemap in Google Search Console.

## Contributing

This is a community project and contributions are welcome through pull requests. Start with [CONTRIBUTING.md](CONTRIBUTING.md). In short: branch from `main`, make one focused change, run `npm run verify`, open a pull request and fill in the template. CI must pass and a maintainer reviews before the squash-merge.

AI coding tools are welcome and follow the shared rules in [AGENTS.md](AGENTS.md). Maintainers: the one-time GitHub settings are in [docs/maintainers.md](docs/maintainers.md).

The code is under the [MIT License](LICENSE). Content, photos and logos are not; see [LICENSE-CONTENT.md](LICENSE-CONTENT.md).

## Related documents

- [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md): how to take part.
- [AGENTS.md](AGENTS.md): rules for AI coding tools.

- [SOURCES.md](SOURCES.md): where every published fact comes from.
- [CONTENT-GAPS.md](CONTENT-GAPS.md): what still needs confirmation or assets from the organizers.
