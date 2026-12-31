import { expect, test } from '@playwright/test';
import { MAIN_PAGES, RESPONSIVE, isDesktopNav } from './helpers';

test.describe('main navigation', { tag: RESPONSIVE }, () => {
  test('desktop navigation reaches every main page', async ({ page }) => {
    test.skip(!isDesktopNav(page), 'desktop navigation bar is only shown on wide screens');
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main' });

    for (const target of MAIN_PAGES) {
      if (!target.nav) continue;
      await nav.getByRole('link', { name: target.nav, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${target.path}/?$`));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(target.heading);
      await expect(nav.getByRole('link', { name: target.nav, exact: true })).toHaveAttribute(
        'aria-current',
        'page',
      );
    }
  });

  test('the wordmark links home', async ({ page }) => {
    await page.goto('/about');
    await page
      .getByRole('banner')
      .getByRole('link', { name: /Colombo Quality Camp — home/ })
      .click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(MAIN_PAGES[0].heading);
  });

  test('speakers directory is not in the menus but is reachable from the home page', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(
      page.getByRole('banner').locator('a[href="/speakers"], a[href$="/speakers"]'),
    ).toHaveCount(0);
    await page.locator('main a[href$="/speakers"]').first().click();
    await expect(page).toHaveURL(/\/speakers\/?$/);
  });

  test('header call-to-action leads to Quality Week 2027', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 640, 'CTA lives in the menu on small screens');
    await page.goto('/');
    await page.locator('[data-header-cta]').click();
    await expect(page).toHaveURL(/\/quality-week\/2027\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Quality Week 2027');
  });

  test('footer lists every main page and every edition', async ({ page }) => {
    await page.goto('/');
    const footer = page.getByRole('contentinfo');
    for (const target of MAIN_PAGES) {
      if (!target.nav) continue;
      await expect(
        footer
          .getByRole('navigation', { name: 'Footer' })
          .getByRole('link', { name: target.nav, exact: true }),
      ).toHaveAttribute('href', target.path);
    }
    for (const year of [2027, 2026, 2025, 2023]) {
      await expect(footer.getByRole('link', { name: `Quality Week ${year}` })).toHaveAttribute(
        'href',
        `/quality-week/${year}`,
      );
    }
  });

  test('skip link moves focus to the main content', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skip).toBeFocused();
    await skip.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
  });
});

test.describe('mobile navigation', { tag: RESPONSIVE }, () => {
  test.beforeEach(async ({ page }) => {
    test.skip(isDesktopNav(page), 'menu button is only shown below the desktop breakpoint');
    await page.goto('/');
  });

  test('menu button opens and closes the panel and reports its state', async ({ page }) => {
    const toggle = page.getByRole('button', { name: 'Open menu' });
    const panel = page.getByRole('navigation', { name: 'Mobile' });

    await expect(panel).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await toggle.click();
    await expect(panel).toBeVisible();
    const close = page.getByRole('button', { name: 'Close menu' });
    await expect(close).toHaveAttribute('aria-expanded', 'true');
    for (const target of MAIN_PAGES) {
      if (target.nav)
        await expect(panel.getByRole('link', { name: target.nav, exact: true })).toBeVisible();
    }

    await close.click();
    await expect(panel).toBeHidden();
  });

  test('Escape closes the panel and returns focus to the button', async ({ page }) => {
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
  });

  test('menu is keyboard operable and navigates', async ({ page }) => {
    const toggle = page.getByRole('button', { name: 'Open menu' });
    await toggle.focus();
    await page.keyboard.press('Enter');
    const panel = page.getByRole('navigation', { name: 'Mobile' });
    await panel.getByRole('link', { name: 'Resources', exact: true }).click();
    await expect(page).toHaveURL(/\/resources\/?$/);
    await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeHidden();
  });

  test('menu offers the Quality Week 2027 call-to-action', async ({ page }) => {
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page
      .getByRole('navigation', { name: 'Mobile' })
      .getByRole('link', { name: 'Quality Week 2027' })
      .click();
    await expect(page).toHaveURL(/\/quality-week\/2027\/?$/);
  });
});
