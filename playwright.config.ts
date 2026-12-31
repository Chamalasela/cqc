import { defineConfig, devices } from '@playwright/test';

// Override with PORT=4400 npm test if 4321 is taken (for example by `npm run dev`).
const PORT = Number(process.env.PORT ?? 4321);
const baseURL = `http://localhost:${PORT}`;

/**
 * Tests run against the production build served by `astro preview`,
 * so run `npm run build` first (CI and `npm run verify` do this).
 *
 * - unit     pure logic (edition stages, calendar files), no browser
 * - desktop           the full end-to-end suite
 * - tablet / mobile   only the tests tagged @responsive: the ones whose result can
 *                     change with screen size (menus, layout, contrast, touch targets).
 *                     Content does not change with the viewport, so it is checked once.
 */
const RESPONSIVE = /@responsive/;

export default defineConfig({
  testDir: './tests',
  testIgnore: 'external/**',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'unit', testMatch: 'unit/**/*.spec.ts' },
    {
      name: 'desktop',
      testMatch: 'e2e/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'tablet',
      testMatch: 'e2e/**/*.spec.ts',
      grep: RESPONSIVE,
      use: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 }, hasTouch: true },
    },
    {
      name: 'mobile',
      testMatch: 'e2e/**/*.spec.ts',
      grep: RESPONSIVE,
      use: { ...devices['Pixel 7'] },
    },
  ],
  webServer: {
    command: `npm run preview -- --port ${PORT}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
