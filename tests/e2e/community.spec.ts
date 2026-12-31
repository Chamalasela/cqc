import { expect, test } from '@playwright/test';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CONTACT_EMAIL } from './helpers';

const TEAM_PHOTOS = readdirSync(
  fileURLToPath(new URL('../../src/assets/team/', import.meta.url)),
).filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file)).length;

test.describe('contact information', () => {
  test('contact page shows the verified email as a mailto link', async ({ page }) => {
    await page.goto('/contact');
    const email = page.locator('[data-contact-email]');
    await expect(email).toHaveText(CONTACT_EMAIL);
    await expect(email).toHaveAttribute('href', `mailto:${CONTACT_EMAIL}`);
  });

  test('contact page links to the official channels', async ({ page }) => {
    await page.goto('/contact');
    const social = page.locator('[data-social-links]');
    await expect(social.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/company/colombo-quality-camp',
    );
    await expect(social.getByRole('link', { name: /YouTube/ })).toHaveAttribute(
      'href',
      'https://www.youtube.com/@colomboqualitycamp7082',
    );
  });

  test('the footer says the site is made with love for the QA community', async ({ page }) => {
    await page.goto('/');
    const line = page.getByRole('contentinfo').locator('[data-made-with]');
    // The heart is decorative; screen readers get the word instead.
    await expect(line).toHaveText(/Made with\s*love\s*for the QA community/);
    await expect(line.locator('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  test('the email is available in the footer of every main page', async ({ page }) => {
    for (const path of ['/', '/about', '/quality-week/2027', '/events', '/speakers']) {
      await page.goto(path);
      await expect(
        page.getByRole('contentinfo').getByRole('link', { name: CONTACT_EMAIL }),
      ).toHaveAttribute('href', `mailto:${CONTACT_EMAIL}`);
    }
  });

  test('there is no fake form: contact and get-involved submit nothing', async ({ page }) => {
    for (const path of ['/contact', '/get-involved']) {
      await page.goto(path);
      await expect(page.locator('form')).toHaveCount(0);
      await expect(page.locator('input, textarea, button[type="submit"]')).toHaveCount(0);
    }
  });
});

test.describe('get involved', () => {
  test('offers the six participation pathways, each with a real action', async ({ page }) => {
    await page.goto('/get-involved');
    const pathways = page.locator('[data-pathways] > li');
    await expect(pathways).toHaveCount(6);
    await expect(pathways.getByRole('heading')).toHaveText([
      'Become a speaker',
      'Volunteer',
      'Attend events',
      'Share educational content',
      'Become a community partner',
      'Arrange corporate training',
    ]);

    for (const id of ['speak', 'volunteer', 'share', 'partner', 'training']) {
      await expect(page.locator(`#${id} a.btn`)).toHaveAttribute(
        'href',
        new RegExp(`^mailto:${CONTACT_EMAIL.replace('.', '\\.')}\\?subject=`),
      );
    }
    await expect(page.locator('#attend a.btn')).toHaveAttribute('href', '/events');
  });
});

test.describe('about', () => {
  test('covers history, purpose, focus, Quality Week and the strategic partner', async ({
    page,
  }) => {
    await page.goto('/about');
    for (const id of ['history', 'purpose', 'values', 'focus', 'quality-week', 'partner']) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
    await expect(page.locator('#history')).toContainText('founded in 2017');
    await expect(page.locator('#history')).not.toContainText('2020');

    // The timeline lists the organizer-confirmed milestones in order, then the upcoming edition.
    const timeline = page.locator('[data-timeline] > li');
    await expect(timeline).toHaveCount(9);
    await expect(timeline.locator('p:first-of-type')).toHaveText([
      '2017',
      'September 2017',
      'December 2018',
      'August 2019',
      'November 2021',
      'January 2023',
      'November 2023',
      'February 2026',
      '2027',
    ]);
    await expect(
      timeline.nth(4).getByRole('link', { name: 'First Quality Week.' }),
    ).toHaveAttribute('href', '/quality-week/2021');
    await expect(page.locator('[data-partner="99x"]')).toBeVisible();
  });

  test('team photo wall shows every picture in src/assets/team, with no names or titles', async ({
    page,
  }) => {
    await page.goto('/about');
    const wall = page.locator('#team');
    if (TEAM_PHOTOS === 0) {
      // Nothing to show yet: the section must be absent, not empty.
      await expect(wall).toHaveCount(0);
      return;
    }
    const photos = wall.locator('[data-team] > li');
    await expect(photos).toHaveCount(TEAM_PHOTOS);
    await expect(photos.locator('img')).toHaveCount(TEAM_PHOTOS);
    for (const text of await photos.allInnerTexts()) expect(text.trim()).toBe('');
    for (const alt of await photos
      .locator('img')
      .evaluateAll((imgs) => imgs.map((i) => i.getAttribute('alt')))) {
      expect(alt).toBeTruthy();
    }
  });
});

test.describe('homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('hero offers the two calls to action', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Engineering a better quality future.',
    );
    await expect(page.getByRole('link', { name: 'Explore Quality Week 2027' })).toHaveAttribute(
      'href',
      '/quality-week/2027',
    );
    await expect(
      page.locator('main').getByRole('link', { name: 'Get Involved', exact: true }),
    ).toHaveAttribute('href', '/get-involved');
  });

  test('shows exactly the six organizer-confirmed community facts', async ({ page }) => {
    const facts = page.locator('[data-impact] > div');
    await expect(facts).toHaveCount(6);
    await expect(facts.locator('dd')).toHaveText(['2017', '23', '21', '5', '1.6K', '1.3K']);
  });

  test('features Quality Week 2027 as coming soon without invented details', async ({ page }) => {
    const featured = page.locator('[data-featured-event]');
    await expect(featured.getByRole('heading', { level: 2 })).toHaveText('Quality Week 2027');
    await expect(featured.locator('[data-stage]')).toHaveText('Coming soon');
    await expect(featured.getByRole('link', { name: /Official announcements/ })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/company/colombo-quality-camp',
    );
    await expect(featured).not.toContainText(
      /\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/,
    );
  });

  test('presents the nine focus areas and identifies speakers as past speakers', async ({
    page,
  }) => {
    await expect(page.locator('#focus').getByRole('listitem')).toHaveCount(9);
    const speakers = page.locator('#speakers');
    await expect(speakers).toContainText('Past speakers');
    await expect(speakers).toContainText('lineup has not been announced');
    await expect(speakers.getByRole('listitem')).toHaveCount(6);
    for (const card of await speakers.getByRole('listitem').all()) {
      await expect(card).toContainText(/Past speaker · 20\d\d/);
    }
  });
});
