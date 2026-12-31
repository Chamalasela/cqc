import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { RESPONSIVE, allRoutes, isDesktopNav, pageTags } from './helpers';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

function summarize(violations: Awaited<ReturnType<AxeBuilder['analyze']>>['violations']) {
  return violations.map((v) => ({
    rule: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
  }));
}

test.describe('automated accessibility checks (axe-core, WCAG 2.2 A/AA rules)', () => {
  const routes = allRoutes();
  for (const route of routes) {
    const tag = pageTags(route, routes);
    test(`${route} has no detectable violations`, { tag }, async ({ page }) => {
      await page.goto(route);
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(summarize(results.violations)).toEqual([]);
    });
  }

  test('open mobile menu has no detectable violations', { tag: RESPONSIVE }, async ({ page }) => {
    test.skip(isDesktopNav(page), 'menu button is only shown below the desktop breakpoint');
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(summarize(results.violations)).toEqual([]);
  });

  test(
    'filtered empty state has no detectable violations',
    { tag: RESPONSIVE },
    async ({ page }) => {
      await page.goto('/resources?type=slides');
      await expect(page.locator('[data-filter-empty]')).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(summarize(results.violations)).toEqual([]);
    },
  );
});

test.describe('keyboard and motion', { tag: RESPONSIVE }, () => {
  test('interactive elements show a visible focus indicator', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab'); // skip link
    await page.keyboard.press('Tab'); // wordmark
    const outline = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement!);
      return { width: parseFloat(style.outlineWidth), style: style.outlineStyle };
    });
    expect(outline.style).not.toBe('none');
    expect(outline.width).toBeGreaterThanOrEqual(2);
  });

  test('speaker filters can be operated with the keyboard alone', async ({ page }) => {
    await page.goto('/speakers');
    await page.getByRole('searchbox', { name: 'Search' }).focus();
    await page.keyboard.type('jon bach');
    await expect(page.locator('[data-filter-item]:not([hidden])')).toHaveCount(1);
    await expect(page.locator('[data-filter-count]')).toHaveAttribute('aria-live', 'polite');
  });

  test('animations are disabled when reduced motion is requested', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const animated = await page.locator('.pulse-node').evaluateAll(
      (nodes) =>
        nodes.filter((n) => {
          const style = getComputedStyle(n);
          return style.animationName !== 'none' && parseFloat(style.animationDuration) > 0.01;
        }).length,
    );
    expect(animated).toBe(0);
  });

  test('touch targets in the header are at least 44px', async ({ page }) => {
    test.skip(isDesktopNav(page), 'checks the compact header');
    await page.goto('/');
    const box = await page.getByRole('button', { name: 'Open menu' }).boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });
});
