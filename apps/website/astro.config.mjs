import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

import { siteUrl } from './site.config.mjs';

const { origin, pathname, hostname } = new URL(siteUrl);
if (hostname.endsWith('.example')) {
  console.warn('The site address is still a placeholder. Set it in site.config.mjs or with SITE_URL.');
}

export default defineConfig({
  site: origin,
  base: pathname,
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap()],
  devToolbar: { enabled: false },
  server: { port: 4321 },
});
