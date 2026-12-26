/** Animations whose code is not in a folder of their own name. */
const folders: Record<string, string> = {
  'alyx-onboarding': 'alyx',
  'binders-decks-gallery': 'binders-decks/gallery',
  'corner-profile': 'corner/profile',
  'corner-search': 'corner/search',
  'crouton-scaling': 'crouton/scaling',
  'crouton-steps': 'crouton/steps',
  'granola-crunched': 'granola/crunched',
  'granola-frosty': 'granola/frosty',
  'lckdn-wire': 'lckdn/wire',
  'shop-surprise': 'shop/surprise',
};

/** Links to the project itself. With `repo` null the GitHub rows say "Coming soon". */
export const project = {
  name: 'halfplastic ui',
  repo: 'https://github.com/half-plastic/halfplastic-ui' as string | null,
  site: 'https://halfplastic.vercel.app',
  email: 'avichandra2k1@outlook.com',
  /** Folder of a demo's code inside the repo. */
  folder: (slug: string) => `apps/expo/src/demos/${folders[slug] ?? slug}`,
};
