import { defineConfig } from '@playwright/test';

/**
 * External link check (`npm run test:links`). Kept separate from the main suite
 * because it depends on third-party sites being reachable. Needs `npm run build`.
 */
export default defineConfig({
  testDir: './tests/external',
  workers: 4,
  retries: 1,
  timeout: 120_000,
  reporter: [['list']],
});
