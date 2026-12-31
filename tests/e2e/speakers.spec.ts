import { expect, test } from '@playwright/test';
import { visibleItems } from './helpers';

const TOTAL = 45;

test.describe('speakers directory', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/speakers');
  });

  test('lists every speaker and identifies them as past speakers', async ({ page }) => {
    await expect(visibleItems(page)).toHaveCount(TOTAL);
    await expect(page.locator('[data-filter-count]')).toHaveText(
      `Showing ${TOTAL} of ${TOTAL} speakers`,
    );
    await expect(page.locator('[data-past-speakers-note]')).toContainText('past speaker');
    await expect(page.locator('[data-past-speakers-note]')).toContainText('has not been announced');
    await expect(page.locator('[data-speaker-list]')).not.toContainText('2027');
  });

  test('searches by name', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Search' }).fill('zilberfeld');
    await expect(visibleItems(page)).toHaveCount(1);
    await expect(visibleItems(page).getByRole('heading')).toHaveText('Gil Zilberfeld');
    await expect(page.locator('[data-filter-count]')).toHaveText(`Showing 1 of ${TOTAL} speakers`);
  });

  test('searches by organization and by subject', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Search' }).fill('99x');
    await expect(visibleItems(page)).toHaveCount(12);

    await page.getByRole('searchbox', { name: 'Search' }).fill('playwright');
    await expect(visibleItems(page).getByRole('heading')).toHaveText('Chatura Bashika');
  });

  test('filters by conference year', async ({ page }) => {
    await page.getByLabel('Conference year').selectOption('2025');
    await expect(visibleItems(page)).toHaveCount(14);
    await page.getByLabel('Conference year').selectOption('2026');
    await expect(visibleItems(page)).toHaveCount(15);
    for (const year of ['2022', '2021']) {
      await page.getByLabel('Conference year').selectOption(year);
      await expect(visibleItems(page)).toHaveCount(10);
    }
    await page.getByLabel('Conference year').selectOption('2026');
    // Returning speakers appear under both years.
    await expect(visibleItems(page).getByRole('heading', { name: 'Gil Zilberfeld' })).toBeVisible();
    await expect(visibleItems(page).getByRole('heading', { name: 'Júlio de Lima' })).toBeVisible();
  });

  test('filters by topic', async ({ page }) => {
    await page.getByLabel('Topic').selectOption('accessibility-testing');
    await expect(visibleItems(page)).toHaveCount(1);
    await expect(visibleItems(page).getByRole('heading')).toHaveText('Dulanga Weragama');
  });

  test('filters by verified location', async ({ page }) => {
    await page.getByLabel('Location').selectOption('local');
    await expect(visibleItems(page)).toHaveCount(3);
    await page.getByLabel('Location').selectOption('international');
    await expect(visibleItems(page).getByRole('heading')).toHaveText('Júlio de Lima');
  });

  test('combines filters, shows an empty state and resets', async ({ page }) => {
    await page.getByLabel('Conference year').selectOption('2026');
    await page.getByLabel('Topic').selectOption('accessibility-testing');
    await expect(visibleItems(page)).toHaveCount(0);
    const empty = page.locator('[data-filter-empty]');
    await expect(empty).toContainText('No speakers match your search');

    await empty.getByRole('button', { name: 'Clear filters' }).click();
    await expect(visibleItems(page)).toHaveCount(TOTAL);
    await expect(page.getByLabel('Conference year')).toHaveValue('');
  });

  test('filter state is restored from the URL', async ({ page }) => {
    await page.goto('/speakers?year=2025&q=accessibility');
    await expect(page.getByLabel('Conference year')).toHaveValue('2025');
    await expect(page.getByRole('searchbox', { name: 'Search' })).toHaveValue('accessibility');
    await expect(visibleItems(page)).toHaveCount(1);
  });

  test('uses initials when no approved portrait exists', async ({ page }) => {
    const card = page.locator('[data-filter-item]', { hasText: 'Dr. Chathuranga Manamendra' });
    await expect(card.locator('[data-avatar-fallback]')).toHaveText('CM');
    await expect(card.locator('img')).toHaveCount(0);
  });
});

test.describe('speaker profile', () => {
  test('shows conference history with year-specific roles', async ({ page }) => {
    await page.goto('/speakers/gil-zilberfeld');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gil Zilberfeld');
    await expect(page.locator('[data-speaker-role]')).toContainText('CTO, TestinGil (as of 2026)');

    const history = page.locator('[data-speaker-history] > li');
    await expect(history).toHaveCount(2);
    await expect(history.nth(0)).toContainText('2026');
    await expect(history.nth(0)).toContainText('The root causes behind flaky tests');
    await expect(history.nth(1)).toContainText('API exploratory testing with Postman');
    await expect(history.nth(0).getByRole('link', { name: /Watch recording/ })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=etnqi67wTAE',
    );
    await expect(history.nth(0).getByRole('link', { name: /2026/ }).first()).toHaveAttribute(
      'href',
      '/quality-week/2026',
    );
  });

  test('hides optional details that are not available', async ({ page }) => {
    await page.goto('/speakers/deep-barot');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Deep Barot');
    // Every speaker now has a published title, so the role line is checked for content;
    // the biography and LinkedIn link are still absent and must stay hidden.
    await expect(page.locator('[data-speaker-role]')).toContainText('CEO, ContextAI (as of 2026)');
    await expect(page.locator('#bio')).toHaveCount(0);
    await expect(page.getByRole('link', { name: /LinkedIn profile/ })).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText(/undefined|null/);
  });

  test('lists every year a returning speaker took part, with the title held each year', async ({
    page,
  }) => {
    await page.goto('/speakers/mihiri-lekamge');
    const history = page.locator('[data-speaker-history] > li');
    await expect(history).toHaveCount(2);
    await expect(history.nth(0)).toContainText('2025');
    await expect(history.nth(0)).toContainText('Associate QA Architect, 99x');
    await expect(history.nth(1)).toContainText('2021');
    await expect(history.nth(1)).toContainText('Privacy Assurance');
    await expect(history.nth(1)).toContainText('Senior QA Lead, 99x');
  });

  test('is reachable from the directory', async ({ page }) => {
    await page.goto('/speakers');
    await page.getByRole('link', { name: 'Mihiri Lekamge' }).click();
    await expect(page).toHaveURL(/\/speakers\/mihiri-lekamge\/?$/);
    await expect(page.locator('main')).toContainText('Associate QA Architect, 99x');
  });
});
