import { expect, test } from '@playwright/test';
import { visibleItems } from './helpers';

test.describe('events listing', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/events');
  });

  test('separates upcoming and past events', async ({ page }) => {
    const upcoming = page.locator('[data-events="upcoming"]');
    const past = page.locator('[data-events="past"]');
    await expect(upcoming.getByRole('heading', { name: 'Quality Week 2027' })).toBeVisible();
    await expect(upcoming).toContainText('Dates to be announced');
    for (const year of [2026, 2025, 2023]) {
      await expect(past.getByRole('heading', { name: `Quality Week ${year}` })).toBeVisible();
    }
    await expect(past.getByRole('heading', { name: 'Quality Week 2027' })).toHaveCount(0);
  });

  test('filters by upcoming or past', async ({ page }) => {
    await expect(visibleItems(page)).toHaveCount(4);

    await page.getByLabel('Show').selectOption('upcoming');
    await expect(visibleItems(page)).toHaveCount(1);
    await expect(page.locator('[data-filter-count]')).toHaveText('Showing 1 of 4 events');
    await expect(page.locator('[data-events="past"] [data-filter-item]').first()).toBeHidden();

    await page.getByLabel('Show').selectOption('past');
    await expect(visibleItems(page)).toHaveCount(3);
    await expect(page).toHaveURL(/when=past/);
  });

  test('filters by event type and shows an empty state when nothing matches', async ({ page }) => {
    await page.getByLabel('Event type').selectOption('conference');
    await expect(visibleItems(page)).toHaveCount(4);
    await expect(page.locator('[data-filter-empty]')).toBeHidden();

    await page.getByLabel('Event type').selectOption('workshop');
    await expect(visibleItems(page)).toHaveCount(0);
    const empty = page.locator('[data-filter-empty]');
    await expect(empty).toBeVisible();
    await expect(empty).toContainText('No events match these filters');

    await empty.getByRole('button', { name: 'Clear filters' }).click();
    await expect(visibleItems(page)).toHaveCount(4);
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
    ]);
  });

  test('event cards open the event page', async ({ page }) => {
    await page.getByRole('link', { name: 'Quality Week 2026' }).first().click();
    await expect(page).toHaveURL(/\/events\/quality-week-2026\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Quality Week 2026');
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
