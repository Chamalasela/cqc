import { expect, test } from '@playwright/test';

// eslint-disable-next-line no-empty-pattern -- Playwright requires a destructured first argument
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'metadata does not depend on viewport');
});

test('robots.txt allows crawling and points to the sitemap', async ({ request }) => {
  const response = await request.get('/robots.txt');
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain('User-agent: *');
  expect(body).toContain('Allow: /');
  expect(body).toMatch(/Sitemap: https:\/\/.+\/sitemap-index\.xml/);
});

test('XML sitemap lists the main pages and dynamic pages', async ({ request }) => {
  const index = await request.get('/sitemap-index.xml');
  expect(index.status()).toBe(200);
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  for (const path of [
    '/about',
    '/quality-week',
    '/quality-week/2027',
    '/quality-week/2023',
    '/events',
    '/events/quality-week-2026',
    '/speakers',
    '/speakers/gil-zilberfeld',
    '/resources',
    '/get-involved',
    '/contact',
  ]) {
    expect(sitemap, path).toMatch(new RegExp(`<loc>https://[^<]+${path}/?</loc>`));
  }
  expect(sitemap).not.toContain('/404');
});

test('pages carry canonical, Open Graph and Twitter metadata', async ({ page, request }) => {
  for (const path of ['/', '/about', '/quality-week/2027', '/speakers/jon-bach']) {
    await page.goto(path);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toMatch(/^https:\/\//);
    expect(new URL(canonical!).pathname.replace(/\/$/, '') || '/').toBe(path);

    for (const property of [
      'og:title',
      'og:description',
      'og:url',
      'og:image',
      'og:type',
      'og:site_name',
    ]) {
      const content = await page.locator(`meta[property="${property}"]`).getAttribute('content');
      expect(content, `${path} ${property}`).toBeTruthy();
    }
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    );
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  }

  // The sharing image exists and is a real PNG of the declared size.
  const image = await request.get('/og-default.png');
  expect(image.status()).toBe(200);
  expect(image.headers()['content-type']).toContain('image/png');
  const png = await image.body();
  expect(png.readUInt32BE(16)).toBe(1200);
  expect(png.readUInt32BE(20)).toBe(630);
});

test('homepage exposes Organization structured data', async ({ page }) => {
  await page.goto('/');
  const data = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').first().textContent())!,
  );
  expect(data['@type']).toBe('Organization');
  expect(data.name).toBe('Colombo Quality Camp');
  expect(data.email).toBe('contact@colomboqualitycamp.com');
  expect(data.foundingDate).toBe('2020');
  expect(data.sameAs).toContain('https://www.linkedin.com/company/colombo-quality-camp');
});

test('dated events expose Event structured data with timezone-correct times', async ({ page }) => {
  await page.goto('/events/quality-week-2026');
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const event = blocks.map((b) => JSON.parse(b)).find((b) => b['@type'] === 'Event');
  expect(event.startDate).toBe('2026-02-16T11:30:00.000Z');
  expect(event.endDate).toBe('2026-02-20T13:00:00.000Z');
  expect(event.organizer.name).toBe('Colombo Quality Camp');
});
