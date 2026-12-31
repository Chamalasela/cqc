import { expect, test } from '@playwright/test';
import { RESPONSIVE, allRoutes, expectNoHorizontalScroll, pageTags } from './helpers';

const routes = allRoutes();

test.describe('every page', () => {
  for (const route of routes) {
    test(`${route} renders cleanly`, { tag: pageTags(route, routes) }, async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push(message.text());
      });
      page.on('pageerror', (error) => consoleErrors.push(error.message));
      const failedRequests: string[] = [];
      page.on('response', (response) => {
        if (response.status() >= 400) failedRequests.push(`${response.status()} ${response.url()}`);
      });

      const response = await page.goto(route, { waitUntil: 'networkidle' });
      expect(response?.status()).toBe(200);

      // Exactly one h1, a title and a description.
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page).toHaveTitle(/Colombo Quality Camp/);
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description?.length ?? 0).toBeGreaterThan(50);

      // Headings never skip a level.
      const levels = await page
        .locator('h1, h2, h3, h4, h5, h6')
        .evaluateAll((nodes) => nodes.map((n) => Number(n.tagName[1])));
      for (let i = 1; i < levels.length; i++) {
        expect(levels[i]! - levels[i - 1]!, `heading ${i + 1} skips a level`).toBeLessThanOrEqual(
          1,
        );
      }

      // Layout fits the viewport.
      await expectNoHorizontalScroll(page);

      // Every image loaded and has alternative text.
      const images = await page.locator('img').evaluateAll((nodes) =>
        (nodes as HTMLImageElement[]).map((img) => ({
          src: img.currentSrc || img.src,
          loaded: img.complete && img.naturalWidth > 0,
          hasAlt: img.hasAttribute('alt'),
        })),
      );
      for (const image of images) {
        expect(image.hasAlt, `${image.src} needs alt text`).toBe(true);
      }
      // Lazy images below the fold may not have loaded; scroll through, then verify.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForLoadState('networkidle');
      const broken = await page
        .locator('img')
        .evaluateAll((nodes) =>
          (nodes as HTMLImageElement[])
            .filter((i) => !(i.complete && i.naturalWidth > 0))
            .map((i) => i.src),
        );
      expect(broken, 'broken images').toEqual([]);

      // No placeholder or misleading links / buttons.
      const badLinks = await page.locator('a').evaluateAll((nodes) =>
        (nodes as HTMLAnchorElement[])
          .filter((a) => {
            const href = a.getAttribute('href');
            return (
              !href || href === '#' || href.startsWith('javascript:') || !a.textContent?.trim()
            );
          })
          .map((a) => a.outerHTML.slice(0, 120)),
      );
      expect(badLinks, 'placeholder or empty links').toEqual([]);

      // In-page anchors point at something that exists.
      const missingAnchors = await page
        .locator('a[href^="#"]')
        .evaluateAll((nodes) =>
          (nodes as HTMLAnchorElement[])
            .map((a) => a.getAttribute('href')!)
            .filter((href) => !document.getElementById(href.slice(1))),
        );
      expect(missingAnchors, 'in-page anchors without a target').toEqual([]);

      // External links are https.
      const insecure = await page
        .locator('a[href^="http:"]')
        .evaluateAll((nodes) => nodes.map((a) => a.getAttribute('href')));
      expect(insecure, 'insecure external links').toEqual([]);

      // No template leftovers.
      await expect(page.locator('body')).not.toContainText(
        /lorem ipsum|undefined|\bNaN\b|\[object Object\]|TODO/i,
      );

      expect(failedRequests, 'failed network requests').toEqual([]);
      expect(consoleErrors, 'browser console errors').toEqual([]);
    });
  }
});

// Not every page gets the full check at tablet and mobile sizes, so this visits all of
// them for the one fault that content can cause there: text too wide for the screen.
test('no page scrolls horizontally', { tag: RESPONSIVE }, async ({ page }) => {
  test.setTimeout(120_000);
  for (const route of routes) {
    await page.goto(route);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `${route} should not scroll horizontally`).toBeLessThanOrEqual(0);
  }
});

test('no broken internal links anywhere on the site', async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'link targets do not depend on viewport');
  test.setTimeout(120_000);

  const targets = new Map<string, string>(); // target → first page that links to it
  for (const route of routes) {
    await page.goto(route);
    const hrefs = await page
      .locator('a[href^="/"]')
      .evaluateAll((nodes) => nodes.map((a) => a.getAttribute('href')!));
    for (const href of hrefs) if (!targets.has(href)) targets.set(href, route);
  }

  expect(targets.size).toBeGreaterThan(30);
  const broken: string[] = [];
  for (const [href, source] of targets) {
    const [path, hash] = href.split('#') as [string, string | undefined];
    const response = await request.get(path);
    if (response.status() !== 200) {
      broken.push(`${href} (linked from ${source}) → ${response.status()}`);
    } else if (hash && !(await response.text()).includes(`id="${hash}"`)) {
      broken.push(`${href} (linked from ${source}) → anchor #${hash} not found`);
    }
  }
  expect(broken).toEqual([]);
});

test('no fabricated statistics appear anywhere', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'content does not depend on viewport');
  test.setTimeout(120_000);

  // Claims we have no verified source for must never be published.
  const forbidden = [
    /\d[\d,.]*\s*\+?\s*(attendees|participants|members|registrations|delegates|followers)/i,
    /\d+\s*\+?\s*countries/i,
    /\d+(\.\d+)?\s*%/,
    /satisfaction|rated \d|\d(\.\d)?\s*\/\s*5|\bstars?\b/i,
    /\d+\s*\+\s*(speakers|events|sessions|talks)/i,
  ];

  for (const route of routes) {
    await page.goto(route);
    let text = await page.locator('body').innerText();

    // The one place figures are allowed: the homepage milestones block. Every figure
    // there comes from src/content/site/config.yaml, where a source is mandatory and
    // is recorded in SOURCES.md. It is cut out here; the rest of the page is checked.
    const sourced = page.locator('[data-impact]');
    if (route === '/') {
      const block = await sourced.innerText();
      expect(text, 'the milestones block should be part of the page text').toContain(block);
      text = text.replace(block, '');
    } else {
      await expect(sourced, `${route} must not show a figures block`).toHaveCount(0);
    }

    for (const pattern of forbidden) {
      expect(text.match(pattern)?.[0], `${route} contains an unverified claim`).toBeUndefined();
    }
  }
});

test('page titles and descriptions are unique', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'metadata does not depend on viewport');
  // Visits every page, like the two crawls above, so it needs the same time allowance.
  test.setTimeout(120_000);
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();
  for (const route of routes) {
    await page.goto(route);
    const title = await page.title();
    const description =
      (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
    expect(titles.get(title), `title of ${route} duplicates another page`).toBeUndefined();
    expect(
      descriptions.get(description),
      `description of ${route} duplicates another page`,
    ).toBeUndefined();
    titles.set(title, route);
    descriptions.set(description, route);
  }
});

test('the 404 page is served for unknown URLs', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: /Back to the homepage/ })).toHaveAttribute(
    'href',
    '/',
  );
});
