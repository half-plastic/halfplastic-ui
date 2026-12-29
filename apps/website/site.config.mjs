/**
 * Where the site will live, path included if it isn't at the root of its
 * domain: 'https://name.github.io/halfplastic-ui' works too. Page addresses for search
 * engines, the sitemap and the picture shown with shared links are made from it.
 * SITE_URL in the environment goes before it.
 */
export const siteUrl = process.env.SITE_URL || 'https://halfplastic.vercel.app';

/**
 * Whether the App Store has the version of Expo Go the app
 * needs (59, due in early January 2027). Until then /try/ says how to get it.
 */
export const expoGoInStores = false;

/** The public beta. Anyone with an iPhone can join. */
export const testFlightBeta = 'https://testflight.apple.com/join/gBpnyMD1';
