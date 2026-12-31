// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// The canonical origin of the deployed site. Override with the SITE_URL
// environment variable on the hosting platform (see README → Deployment).
const site = process.env.SITE_URL ?? 'https://colomboqualitycamp.com';

// https://astro.build/config
export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
