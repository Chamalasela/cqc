import { expect, test } from '@playwright/test';

const ARCHIVE = [
  {
    year: 2026,
    theme: 'Quality in the Age of Intelligence',
    dates: '16–20 February 2026',
    speakers: 15,
  },
  {
    year: 2025,
    theme: 'QA Evolution – Adapting to Change and New Challenges',
    dates: '17–21 February 2025',
    speakers: 14,
  },
  {
    year: 2023,
    theme: 'The Next Frontier: Unveiling New Chapters of Software Quality',
    dates: '20–24 November 2023',
    speakers: 0,
  },
];

test.describe('Quality Week hub', () => {
  test('features the upcoming edition and lists the archive by year', async ({ page }) => {
    await page.goto('/quality-week');
    await expect(page.getByRole('heading', { level: 2, name: 'Quality Week 2027' })).toBeVisible();

    const archive = page.locator('[data-edition-archive]');
    for (const edition of ARCHIVE) {
      await expect(archive.getByRole('link', { name: edition.theme })).toHaveAttribute(
        'href',
        `/quality-week/${edition.year}`,
      );
    }
    await expect(archive.getByRole('link', { name: /2027/ })).toHaveCount(0);
  });
});

test.describe('Quality Week 2027 (announcement stage)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/quality-week/2027');
  });

  test('is presented as coming soon', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Quality Week 2027');
    await expect(page.locator('[data-edition-stage]')).toHaveAttribute(
      'data-edition-stage',
      'announcement',
    );
    await expect(page.locator('[data-stage="announcement"]').first()).toHaveText('Coming soon');
    await expect(page.locator('[data-edition-status]')).toHaveText('Coming soon');
  });

  test('shows no registration, pricing, countdown, dates or theme before they are approved', async ({
    page,
  }) => {
    await expect(page.locator('[data-register]')).toHaveCount(0);
    await expect(page.locator('[data-registration-options]')).toHaveCount(0);
    await expect(page.locator('[data-price]')).toHaveCount(0);
    await expect(page.locator('[data-countdown]')).toHaveCount(0);
    await expect(page.locator('[data-call-for-speakers]')).toHaveCount(0);
    await expect(page.locator('[data-edition-facts]')).toHaveCount(0);
    await expect(page.locator('[data-edition-theme]')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText(/\b(LKR|USD|Rs\.?)\s?\d/);
    await expect(page.locator('[data-empty="registration"]')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Registration is not open yet' })).toBeVisible();
  });

  test('does not present anyone as a confirmed speaker and has no agenda', async ({ page }) => {
    await expect(page.locator('[data-edition-speakers]')).toHaveCount(0);
    await expect(page.locator('[data-empty="speakers"]')).toContainText('has not been announced');
    await expect(page.locator('[data-edition-agenda]')).toHaveCount(0);
    await expect(page.locator('[data-empty="agenda"]')).toBeVisible();
  });

  test('labels subject areas as suggested', async ({ page }) => {
    const topics = page.locator('[data-edition-topics]');
    await expect(topics).toHaveAttribute('data-confirmed', 'false');
    await expect(topics.getByRole('listitem')).toHaveCount(9);
    await expect(page.locator('#topics')).toContainText('Suggested subject areas');
  });

  test('includes FAQ, strategic partner and official announcement links', async ({ page }) => {
    const firstQuestion = page.locator('#faq details').first();
    await expect(firstQuestion.locator('p')).toBeHidden();
    await firstQuestion.locator('summary').click();
    await expect(firstQuestion.locator('p')).toBeVisible();

    await expect(page.locator('[data-partner="99x"]')).toBeVisible();
    await expect(
      page.locator('[data-partner="99x"]').getByRole('img', { name: '99x logo' }),
    ).toBeVisible();
    await expect(
      page.locator('[data-edition-announcements]').getByRole('link', { name: /LinkedIn/ }),
    ).toHaveAttribute('href', 'https://www.linkedin.com/company/colombo-quality-camp');
  });

  test('has no Event structured data until dates are confirmed', async ({ page }) => {
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(blocks.filter((b) => JSON.parse(b)['@type'] === 'Event')).toHaveLength(0);
  });
});

for (const edition of ARCHIVE) {
  test.describe(`Quality Week ${edition.year} (archive)`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`/quality-week/${edition.year}`);
    });

    test('shows the verified theme, dates and completed status', async ({ page }) => {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        `Quality Week ${edition.year}`,
      );
      await expect(page.locator('[data-edition-theme]')).toHaveText(edition.theme);
      await expect(page.locator('[data-edition-facts]')).toContainText(edition.dates);
      await expect(page.locator('[data-edition-facts]')).toContainText('5:00 PM – 6:30 PM');
      await expect(page.locator('[data-edition-status]')).toHaveText('Completed');
    });

    test('never offers registration for a completed edition', async ({ page }) => {
      await expect(page.locator('[data-register]')).toHaveCount(0);
      await expect(page.locator('#registration')).toHaveCount(0);
      await expect(page.locator('[data-countdown]')).toHaveCount(0);
    });

    test('lists the publicly known speakers for that year', async ({ page }) => {
      if (edition.speakers === 0) {
        await expect(page.locator('[data-empty="speakers"]')).toBeVisible();
      } else {
        await expect(page.locator('[data-edition-speakers]').getByRole('listitem')).toHaveCount(
          edition.speakers,
        );
        await expect(page.locator('#speakers')).toContainText('not a complete roster');
      }
    });

    test('exposes Event structured data', async ({ page }) => {
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      const event = blocks.map((b) => JSON.parse(b)).find((b) => b['@type'] === 'Event');
      expect(event).toBeTruthy();
      expect(event.name).toBe(`Quality Week ${edition.year}`);
      expect(event.startDate).toMatch(new RegExp(`^${edition.year}-`));
    });
  });
}

// Editions documented from their official posters: no theme, but a full programme.
for (const edition of [
  { year: 2022, dates: '14–18 November 2022', time: '5:00 PM – 6:15 PM', sessions: 10 },
  { year: 2021, dates: '1–5 November 2021', time: '5:00 PM – 6:00 PM', sessions: 5 },
]) {
  test(`Quality Week ${edition.year} shows its dates, full programme and ten speakers`, async ({
    page,
  }) => {
    await page.goto(`/quality-week/${edition.year}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      `Quality Week ${edition.year}`,
    );
    await expect(page.locator('[data-edition-theme]')).toHaveCount(0);
    await expect(page.locator('[data-edition-facts]')).toContainText(edition.dates);
    await expect(page.locator('[data-edition-facts]')).toContainText(edition.time);
    await expect(page.locator('[data-edition-status]')).toHaveText('Completed');
    await expect(page.locator('[data-register]')).toHaveCount(0);

    await expect(page.locator('[data-edition-speakers]').getByRole('listitem')).toHaveCount(10);
    await expect(page.locator('#speakers')).not.toContainText('not a complete roster');
    await expect(page.locator('[data-edition-agenda] > li')).toHaveCount(edition.sessions);
  });
}

test('Quality Week 2022 lists two talks a day in time order', async ({ page }) => {
  await page.goto('/quality-week/2022');
  const agenda = page.locator('[data-edition-agenda] > li');
  await expect(agenda.nth(0)).toContainText('Assuring the User Experience');
  await expect(agenda.nth(0)).toContainText('5:00 PM – 5:30 PM');
  await expect(agenda.nth(1)).toContainText('Siloed Testing to Agile Testing');
  await expect(agenda.nth(1)).toContainText('5:45 PM – 6:15 PM');
  await expect(agenda.nth(9).getByRole('link', { name: 'Huib Schoots' })).toHaveAttribute(
    'href',
    '/speakers/huib-schoots',
  );
});

test('Quality Week 2021 closes with the recorded panel discussion', async ({ page }) => {
  await page.goto('/quality-week/2021');
  const last = page.locator('[data-edition-agenda] > li').nth(4);
  await expect(last).toContainText('Product Quality and Its Role in Building a Winning Product');
  await expect(last).toContainText('Panel discussion');
  await expect(last.getByRole('link', { name: /Watch recording/ })).toHaveAttribute(
    'href',
    'https://www.youtube.com/watch?v=SbJBN-HSHb4',
  );
  await expect(page.locator('[data-edition-facts]')).toContainText('Zoom');
});

test('Quality Week 2026 reports 11 international and 4 local speakers and links recordings', async ({
  page,
}) => {
  await page.goto('/quality-week/2026');
  await expect(page.locator('[data-edition-facts]')).toContainText('11 international · 4 local');
  const agenda = page.locator('[data-edition-agenda]');
  await expect(agenda.getByRole('link', { name: /Watch recording/ })).toHaveCount(3);
  await expect(
    agenda.getByRole('link', { name: /Watch recording.*Quality Week 2026 — Day 2/ }),
  ).toHaveAttribute('href', 'https://www.youtube.com/watch?v=etnqi67wTAE');
});

test('year navigation moves between editions', async ({ page }) => {
  await page.goto('/quality-week/2026');
  const nav = page.locator('[data-edition-nav]');
  await expect(nav.getByRole('link', { name: '2026' })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('link', { name: '2025' }).click();
  await expect(page).toHaveURL(/\/quality-week\/2025\/?$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Quality Week 2025');
});

test('an unknown edition year returns the 404 page', async ({ page }) => {
  const response = await page.goto('/quality-week/1999');
  expect(response?.status()).toBe(404);
});
