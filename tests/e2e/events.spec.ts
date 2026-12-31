import { expect, test } from '@playwright/test';
import { visibleItems } from './helpers';

// The leadership dialogue is dated, so it moves from upcoming to past by itself
// when the site is rebuilt after the event (6:20 PM Sri Lanka time, 28 January 2027).
const DIALOGUE = {
  slug: 'qa-beyond-today-leadership-dialogue',
  title: 'QA Beyond Today: A Leadership Dialogue',
  isUpcoming: Date.now() < Date.UTC(2027, 0, 28, 12, 50),
};
const UPCOMING = DIALOGUE.isUpcoming ? 2 : 1;
const TOTAL = 10;

test.describe('events listing', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/events');
  });

  test('separates upcoming and past events', async ({ page }) => {
    const upcoming = page.locator('[data-events="upcoming"]');
    const past = page.locator('[data-events="past"]');
    await expect(upcoming.getByRole('heading', { name: 'Quality Week 2027' })).toBeVisible();
    await expect(upcoming).toContainText('Dates to be announced');
    for (const year of [2026, 2025, 2023, 2022, 2021]) {
      await expect(past.getByRole('heading', { name: `Quality Week ${year}` })).toBeVisible();
    }
    await expect(past.getByRole('heading', { name: 'Quality Week 2027' })).toHaveCount(0);
    await expect(
      (DIALOGUE.isUpcoming ? upcoming : past).getByRole('heading', { name: DIALOGUE.title }),
    ).toBeVisible();
  });

  test('filters by upcoming or past', async ({ page }) => {
    await expect(visibleItems(page)).toHaveCount(TOTAL);

    await page.getByLabel('Show').selectOption('upcoming');
    await expect(visibleItems(page)).toHaveCount(UPCOMING);
    await expect(page.locator('[data-filter-count]')).toHaveText(
      `Showing ${UPCOMING} of ${TOTAL} events`,
    );
    await expect(page.locator('[data-events="past"] [data-filter-item]').first()).toBeHidden();

    await page.getByLabel('Show').selectOption('past');
    await expect(visibleItems(page)).toHaveCount(TOTAL - UPCOMING);
    await expect(page).toHaveURL(/when=past/);
  });

  test('filters by event type and shows an empty state when nothing matches', async ({ page }) => {
    await page.getByLabel('Event type').selectOption('conference');
    await expect(visibleItems(page)).toHaveCount(6);
    await expect(page.locator('[data-filter-empty]')).toBeHidden();

    await page.getByLabel('Event type').selectOption('leadership-forum');
    await expect(visibleItems(page)).toHaveCount(1);

    await page.getByLabel('Event type').selectOption('workshop');
    await expect(visibleItems(page)).toHaveCount(1);

    await page.getByLabel('Event type').selectOption('webinar');
    await expect(visibleItems(page)).toHaveCount(0);
    const empty = page.locator('[data-filter-empty]');
    await expect(empty).toBeVisible();
    await expect(empty).toContainText('No events match these filters');

    await empty.getByRole('button', { name: 'Clear filters' }).click();
    await expect(visibleItems(page)).toHaveCount(TOTAL);
    await expect(empty).toBeHidden();
  });

  test('offers every event type', async ({ page }) => {
    const options = page.getByLabel('Event type').locator('option');
    await expect(options).toHaveText([
      'All event types',
      'Conference',
      'Knowledge sharing session',
      'Webinar',
      'Workshop',
      'Community meetup',
      'Technical training',
      'Leadership forum',
    ]);
  });

  test('event cards open the event page', async ({ page }) => {
    await page.getByRole('link', { name: 'Quality Week 2026' }).first().click();
    await expect(page).toHaveURL(/\/events\/quality-week-2026\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Quality Week 2026');
  });
});

test.describe('past community events', () => {
  test('the 2024 automation workshop shows its date, venue and the four presenters', async ({
    page,
  }) => {
    await page.goto('/events/from-scripts-to-success-automation-workshop');
    const facts = page.locator('[data-event-facts]');
    await expect(facts).toContainText('30 November 2024');
    await expect(facts).toContainText('9:00 AM – 5:00 PM');
    await expect(facts).toContainText('99x Auditorium');
    await expect(page.locator('[data-registration-status]')).toHaveText('This event has ended');

    const presenters = page.locator('[data-presenters] > li');
    await expect(presenters).toHaveCount(4);
    await expect(presenters.nth(0)).toContainText('Ruwanthi Soysa');
    await expect(presenters.nth(0)).toContainText('Architect – Test Automation');
    await expect(page.locator('main')).not.toContainText(/undefined|null/);
  });

  for (const event of [
    { slug: 'for-a-few-bugs-more', title: 'For a Few Bugs More', month: 'December 2018' },
    {
      slug: 'introduction-to-codespecjs',
      title: 'Introduction to CodeSpecJS',
      month: 'September 2017',
    },
  ]) {
    test(`${event.title} shows only its month, a photo with alt text and no calendar file`, async ({
      page,
      request,
    }) => {
      await page.goto(`/events/${event.slug}`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(event.title);
      await expect(page.locator('[data-event-facts]')).toContainText(event.month);
      await expect(page.locator('[data-event-facts]')).not.toContainText('To be announced');
      await expect(page.locator('[data-registration-status]')).toHaveText('This event has ended');
      await expect(page.locator('#details img')).toHaveAttribute('alt', /.{20,}/);
      await expect(page.locator('[data-ics]')).toHaveCount(0);
      expect((await request.get(`/events/${event.slug}.ics`)).status()).toBe(404);

      // Listed as a past event, under its month.
      await page.goto('/events');
      const card = page.locator('[data-events="past"] [data-filter-item]', {
        hasText: event.title,
      });
      await expect(card).toContainText(event.month);
      await expect(card).toContainText('Past event');
    });
  }

  test('the About timeline links to the two earliest events', async ({ page }) => {
    await page.goto('/about');
    const timeline = page.locator('[data-timeline]');
    await expect(
      timeline.getByRole('link', { name: /Introduction to CodeSpecJS/ }),
    ).toHaveAttribute('href', '/events/introduction-to-codespecjs');
    await expect(timeline.getByRole('link', { name: /For a Few Bugs More/ })).toHaveAttribute(
      'href',
      '/events/for-a-few-bugs-more',
    );
  });
});

test.describe('home page — coming up', () => {
  test('lists the leadership dialogue until it has taken place, then hides the section', async ({
    page,
  }) => {
    await page.goto('/');
    const section = page.locator('#coming-up');
    if (!DIALOGUE.isUpcoming) {
      await expect(section).toHaveCount(0);
      return;
    }
    const cards = section.locator('[data-coming-up] > li');
    await expect(cards).toHaveCount(1);
    await expect(cards.getByRole('heading', { name: DIALOGUE.title })).toBeVisible();
    await expect(cards).toContainText('28 January 2027');
    // Quality Week 2027 has no date yet and its own section, so it is not repeated here.
    await expect(section).not.toContainText('Quality Week 2027');

    await cards.getByRole('link', { name: DIALOGUE.title }).click();
    await expect(page).toHaveURL(new RegExp('/events/' + DIALOGUE.slug + '/?$'));
  });
});

test.describe('event detail — registration visibility', () => {
  test('an upcoming event without an approved link shows status but no register button', async ({
    page,
  }) => {
    await page.goto('/events/quality-week-2027');
    await expect(page.locator('[data-registration-status]')).toHaveText(
      'Registration not yet open',
    );
    await expect(page.locator('[data-register]')).toHaveCount(0);
    await expect(page.locator('[data-event-facts]')).toContainText('To be announced');
  });

  test('an invitation-only event shows its theme, time and venue, and never a register button', async ({
    page,
  }) => {
    await page.goto(`/events/${DIALOGUE.slug}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(DIALOGUE.title);
    const theme = page.locator('[data-event-theme]');
    await expect(theme).toContainText(
      'QA in the Age of AI: Transforming Teams, Skills and Strategy',
    );
    await expect(theme).toContainText('Is QA ready for AI-DLC?');

    const facts = page.locator('[data-event-facts]');
    await expect(facts).toContainText('28 January 2027');
    await expect(facts).toContainText('In person · 99x Cafe');
    await expect(page.locator('[data-registration-status]')).toHaveText(
      DIALOGUE.isUpcoming ? 'By invitation only' : 'This event has ended',
    );
    await expect(page.locator('[data-register]')).toHaveCount(0);
  });

  test('the invitation-only event has a calendar file with the right times', async ({
    request,
  }) => {
    const response = await request.get(`/events/${DIALOGUE.slug}.ics`);
    expect(response.status()).toBe(200);
    const ics = await response.text();
    // 5:00 PM – 6:20 PM in Asia/Colombo (UTC+5:30) is 11:30–12:50 UTC.
    expect(ics).toContain('DTSTART:20270128T113000Z');
    expect(ics).toContain('DTEND:20270128T125000Z');
    expect(ics).not.toContain('RRULE');
  });

  test('a past event is marked as ended and has no register button', async ({ page }) => {
    await page.goto('/events/quality-week-2025');
    await expect(page.locator('[data-registration-status]')).toHaveText('This event has ended');
    await expect(page.locator('[data-register]')).toHaveCount(0);
    await expect(page.locator('[data-event-facts]')).toContainText('17–21 February 2025');
    await expect(page.locator('[data-event-facts]')).toContainText('Online');
  });

  test('links to the matching conference edition and its recordings', async ({ page }) => {
    await page.goto('/events/quality-week-2026');
    await expect(page.locator('[data-edition-link]')).toHaveAttribute('href', '/quality-week/2026');
    await expect(page.locator('#resources').getByRole('listitem')).toHaveCount(3);
  });
});

test.describe('calendar downloads', () => {
  test('an event with confirmed dates downloads a valid .ics file', async ({ page }) => {
    await page.goto('/events/quality-week-2026');
    const link = page.locator('[data-ics]');
    await expect(link).toHaveAttribute('href', '/events/quality-week-2026.ics');

    const [download] = await Promise.all([page.waitForEvent('download'), link.click()]);
    expect(download.suggestedFilename()).toBe('quality-week-2026.ics');

    const stream = await download.createReadStream();
    const chunks: Buffer[] = [];
    for await (const chunk of stream) chunks.push(chunk as Buffer);
    const ics = Buffer.concat(chunks).toString('utf8');

    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('SUMMARY:Quality Week 2026');
    // 5:00 PM – 6:30 PM in Asia/Colombo (UTC+5:30) is 11:30–13:00 UTC.
    expect(ics).toContain('DTSTART:20260216T113000Z');
    expect(ics).toContain('DTEND:20260216T130000Z');
    expect(ics).toContain('RRULE:FREQ=DAILY;COUNT=5');
    expect(ics).toContain('END:VCALENDAR');
  });

  test('the calendar endpoint is served for every dated event', async ({ request }) => {
    for (const slug of ['quality-week-2026', 'quality-week-2025', 'quality-week-2023']) {
      const response = await request.get(`/events/${slug}.ics`);
      expect(response.status(), slug).toBe(200);
      expect(await response.text()).toContain('BEGIN:VEVENT');
    }
  });

  test('an event without confirmed dates offers no calendar download', async ({
    page,
    request,
  }) => {
    await page.goto('/events/quality-week-2027');
    await expect(page.locator('[data-ics]')).toHaveCount(0);
    expect((await request.get('/events/quality-week-2027.ics')).status()).toBe(404);
  });
});
