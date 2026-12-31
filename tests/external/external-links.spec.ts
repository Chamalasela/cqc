/**
 * Checks that every external link published on the site still resolves.
 * Run with `npm run test:links` after `npm run build`.
 *
 * Some sites (LinkedIn, some news sites) refuse automated requests with
 * 403/429/999. Those are reported as "could not verify automatically" rather
 * than failures — check them by hand. YouTube videos are verified through the
 * oEmbed endpoint, which correctly reports removed or private videos.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

const dist = fileURLToPath(new URL('../../dist/', import.meta.url));

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? htmlFiles(join(dir, entry.name))
      : entry.name.endsWith('.html')
        ? [join(dir, entry.name)]
        : [],
  );
}

const links = new Set<string>();
for (const file of htmlFiles(dist)) {
  for (const match of readFileSync(file, 'utf8').matchAll(/<a\s[^>]*href="(https:\/\/[^"]+)"/g)) {
    links.add(match[1]!.replace(/&amp;/g, '&'));
  }
}

const BOT_BLOCKED = new Set([401, 403, 429, 999]);
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

test('the built site contains external links to check', () => {
  expect(links.size).toBeGreaterThan(5);
});

for (const url of [...links].sort()) {
  test(`external link resolves: ${url}`, async ({ request }, testInfo) => {
    const youtube = url.match(/youtube\.com\/watch\?v=([\w-]{11})/);
    const target = youtube
      ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`
      : url;

    const response = await request.get(target, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/json;q=0.9,*/*;q=0.8' },
      timeout: 30_000,
      maxRedirects: 5,
    });
    const status = response.status();

    if (BOT_BLOCKED.has(status)) {
      testInfo.annotations.push({
        type: 'could not verify automatically',
        description: `${url} answered ${status} (blocks automated requests) — check by hand`,
      });
      test.skip(true, `${status}: site blocks automated requests`);
    }

    expect(status, `${url} returned ${status}`).toBeLessThan(400);
    if (youtube) expect((await response.json()).title).toBeTruthy();
  });
}
