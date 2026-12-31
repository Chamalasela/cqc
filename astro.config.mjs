// @ts-check
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// The canonical origin of the deployed site. Override with the SITE_URL
// environment variable on the hosting platform (see README → Deployment).
const site = process.env.SITE_URL ?? 'https://colomboqualitycamp.com';

// Only needed when the site is served from a sub-folder, as on the GitHub Pages
// preview (https://<user>.github.io/cqc/ → BASE_PATH=/cqc). Leave unset on a
// real domain.
const base = (process.env.BASE_PATH ?? '').replace(/\/+$/, '');

/**
 * Pages and components link to each other with root paths such as "/about".
 * When the site is built for a sub-folder, this rewrites those links (and the
 * absolute URLs in metadata and calendar files) to include the folder, and
 * tells search engines not to index the preview copy.
 *
 * @param {string} basePath e.g. "/cqc"
 * @returns {import('astro').AstroIntegration}
 */
function subfolderPreview(basePath) {
  const origin = new URL(site).origin;
  const folder = basePath.slice(1);

  /** @param {string} dir @returns {Promise<string[]>} */
  async function walk(dir) {
    const entries = await readdir(dir, { withFileTypes: true });
    const nested = await Promise.all(
      entries.map((entry) =>
        entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
      ),
    );
    return nested.flat();
  }

  return {
    name: 'subfolder-preview',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const rootLink = new RegExp(`(\\s(?:href|src|action)=")/(?!/|${folder}(?:/|"))`, 'g');
        const absolute = new RegExp(`${origin}/(?!${folder}(?:/|"|$))`, 'g');
        let changed = 0;

        for (const file of await walk(root)) {
          if (!/\.(html|ics)$/.test(file)) continue;
          const before = await readFile(file, 'utf8');
          let after = before.replace(absolute, `${origin}${basePath}/`);
          if (file.endsWith('.html')) after = after.replace(rootLink, `$1${basePath}/`);
          if (after !== before) {
            await writeFile(file, after);
            changed++;
          }
        }

        await writeFile(join(root, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
        logger.info(`Rewrote links in ${changed} files for ${basePath}; preview is not indexable.`);
      },
    },
  };
}

// https://astro.build/config
export default defineConfig({
  site,
  ...(base ? { base } : {}),
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [sitemap(), ...(base ? [subfolderPreview(base)] : [])],
  vite: {
    plugins: [tailwindcss()],
  },
});
