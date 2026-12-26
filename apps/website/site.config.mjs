/**
 * Where the site will live, path included if it isn't at the root of its
 * domain: 'https://name.github.io/halfplastic-ui' works too. Page addresses for search
 * engines, the sitemap and the picture shown with shared links are made from it.
 * SITE_URL in the environment goes before it.
 */
export const siteUrl = process.env.SITE_URL || 'https://halfplastic.vercel.app';
