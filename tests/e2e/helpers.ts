import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, type Page } from '@playwright/test';

const dist = fileURLToPath(new URL('../../dist/', import.meta.url));

/** Every page of the built site, read from the generated sitemap. */
export function allRoutes(): string[] {
  const files = readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f));
  if (files.length === 0) throw new Error('No sitemap found in dist/. Run `npm run build` first.');
  const routes = files.flatMap((file) =>
    [...readFileSync(dist + file, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (m) => new URL(m[1]!).pathname.replace(/\/$/, '') || '/',
    ),
  );
  return [...new Set(routes)].sort();
}

/** Tag for tests that also run at tablet and mobile sizes (see playwright.config.ts). */
export const RESPONSIVE = '@responsive';

/**
 * Tags for a per-page test. Every page is checked on desktop. On tablet and mobile
 * one page per layout is enough: all speaker profiles share one template, so only
 * the first is tagged. Events and editions differ in shape, so all of them are.
 */
export function pageTags(route: string, routes: string[]): string[] {
  const firstSpeaker = routes.find((r) => r.startsWith('/speakers/'));
  return route.startsWith('/speakers/') && route !== firstSpeaker ? [] : [RESPONSIVE];
}

/**
 * The eight top-level pages. `nav: null` means the page is not in the main menu:
 * the home page (reached through the logo) and the speakers directory (reached
 * from the home page and from each Quality Week edition).
 */
export const MAIN_PAGES = [
  { path: '/', nav: null, heading: /Engineering a better quality future/i },
  { path: '/about', nav: 'About', heading: /quality engineering community/i },
  { path: '/quality-week', nav: 'Quality Week', heading: /^Quality Week$/ },
  { path: '/events', nav: 'Events', heading: /Learn together/i },
  { path: '/speakers', nav: null, heading: /share their craft/i },
  { path: '/resources', nav: 'Resources', heading: /Knowledge, shared freely/i },
  { path: '/get-involved', nav: 'Get Involved', heading: /made by the people in it/i },
  { path: '/contact', nav: 'Contact', heading: /Say hello/i },
] as const;

export const CONTACT_EMAIL = 'contact@colomboqualitycamp.com';

/** True when the layout shows the full desktop navigation bar. */
export function isDesktopNav(page: Page): boolean {
  return (page.viewportSize()?.width ?? 0) >= 1280;
}

export async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, 'page should not scroll horizontally').toBeLessThanOrEqual(0);
}

export function visibleItems(page: Page) {
  return page.locator('[data-filter-item]:not([hidden])');
}
