import { expect, test } from '@playwright/test';
import { visibleItems } from './helpers';

const RECORDINGS = [
  'https://www.youtube.com/watch?v=SbJBN-HSHb4',
  'https://www.youtube.com/watch?v=5dWC_KhYuvk',
  'https://www.youtube.com/watch?v=etnqi67wTAE',
  'https://www.youtube.com/watch?v=TuVwfvhkmtA',
  'https://www.youtube.com/watch?v=Ku8LJLhhZhE',
];

test.describe('resource library', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/resources');
  });

  test('lists every verified recording with a direct link', async ({ page }) => {
    await expect(visibleItems(page)).toHaveCount(RECORDINGS.length);
    for (const url of RECORDINGS) {
      await expect(page.locator(`[data-resource-list] a[href="${url}"]`)).toHaveCount(1);
    }
  });

  test('filters by year', async ({ page }) => {
    await page.getByLabel('Year').selectOption('2026');
    await expect(visibleItems(page)).toHaveCount(3);
    await page.getByLabel('Year').selectOption('2021');
    await expect(visibleItems(page)).toHaveCount(1);
    await expect(visibleItems(page)).toContainText('Quality Week 2021');
    await expect(page.locator('[data-filter-count]')).toHaveText('Showing 1 of 5 resources');
  });

  test('filters by resource type, with an empty state for unpublished types', async ({ page }) => {
    await expect(page.getByLabel('Resource type').locator('option')).toHaveText([
      'All types',
      'Conference recording',
      'Presentation slides',
      'Article',
      'Tutorial',
      'Workshop material',
    ]);

    await page.getByLabel('Resource type').selectOption('recording');
    await expect(visibleItems(page)).toHaveCount(5);

    await page.getByLabel('Resource type').selectOption('slides');
    await expect(visibleItems(page)).toHaveCount(0);
    await expect(page.locator('[data-filter-empty]')).toContainText(
      'No resources match these filters',
    );
  });

  test('filters by topic and by search text', async ({ page }) => {
    await page.getByLabel('Topic').selectOption('quality-engineering');
    await expect(visibleItems(page)).toHaveCount(1);
    await page.getByRole('button', { name: 'Clear', exact: true }).click();
    await expect(visibleItems(page)).toHaveCount(5);

    await page.getByRole('searchbox', { name: 'Search' }).fill('day 5');
    await expect(visibleItems(page)).toHaveCount(3);
  });

  test('videos contact YouTube only after play, using the privacy-enhanced domain', async ({
    page,
  }) => {
    const youtubeRequests: string[] = [];
    await page.route(/youtube|ytimg|googlevideo/, (route) => {
      youtubeRequests.push(route.request().url());
      return route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<!doctype html><title>stub</title>',
      });
    });
    await page.reload();
    await expect(page.locator('iframe')).toHaveCount(0);
    expect(youtubeRequests).toHaveLength(0);

    await page.getByRole('button', { name: 'Play recording: Quality Week 2026 — Day 2' }).click();
    const frame = page.locator('iframe');
    await expect(frame).toHaveCount(1);
    await expect(frame).toHaveAttribute(
      'src',
      /^https:\/\/www\.youtube-nocookie\.com\/embed\/etnqi67wTAE/,
    );
    await expect(frame).toHaveAttribute('title', 'Quality Week 2026 — Day 2');
    expect(youtubeRequests.every((url) => url.includes('youtube-nocookie.com'))).toBe(true);
  });
});

test('homepage features recordings and links to the full library', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#recordings');
  await expect(section.getByRole('listitem')).toHaveCount(3);
  await section.getByRole('link', { name: 'Open the resource library' }).click();
  await expect(page).toHaveURL(/\/resources\/?$/);
});
