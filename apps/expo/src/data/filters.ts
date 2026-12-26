import { demos, type Demo, type DemoIcon } from './demos';

export type FilterKind = 'design' | 'app' | 'effect';

export interface FilterGroup {
  /** Unique across the three kinds. */
  id: string;
  label: string;
  slugs: readonly string[];
  /** The app's icon, on the app groups. */
  icon?: DemoIcon;
}

/**
 * The first of three ways to narrow the gallery down: by what somebody is designing
 * rather than by how it was built. An animation can be in several. The finer
 * words (blur, skia, haptics…) are the `tags` in demos.ts, for the search.
 */
export const filters = [
  {
    id: 'transitions',
    label: 'Transitions',
    slugs: [
      'airbnb', 'corner-search', 'shop-surprise', 'shop', 'cosmos', 'yapa', 'archiv', 'rex', 'pinterest', 'places',
      'timepage', 'luma', 'family-nfts', 'binders-decks-gallery', 'binders-decks', 'district', 'blinkit', 'goat',
    ],
  },
  {
    id: 'sheets',
    label: 'Sheets',
    slugs: [
      'structured', 'spotify', 'granola-frosty', 'crouton-steps', 'alyx', 'ssense', 'family-tray', 'luma', 'lckdn',
      'family-nfts', 'shop', 'corner-search', 'tenten',
    ],
  },
  {
    id: 'onboarding',
    label: 'Onboarding',
    slugs: ['treeo', 'kissaten', 'amie', 'alyx-onboarding', 'everyplace', 'eimi', 'psst', 'pass', 'tenten'],
  },
  {
    id: 'social',
    label: 'Social',
    slugs: [
      'corner-profile', 'corner-search', 'treeo', 'polymarket', 'pinterest', 'luma', 'tenten', 'mrmr', 'x-drawer',
    ],
  },
  {
    id: 'shopping',
    label: 'Shopping',
    slugs: ['shop', 'shop-surprise', 'goat', 'cosmos', 'ssense', 'archiv', 'blinkit', 'yapa', 'district', 'airbnb'],
  },
  {
    id: 'cards',
    label: 'Cards',
    slugs: [
      'binders-decks', 'binders-decks-gallery', 'yapa', 'psst', 'places', 'archiv', 'shop', 'corner-search', 'district',
      'blinkit', 'pinterest', 'eimi',
    ],
  },
  {
    id: 'playful',
    label: 'Playful',
    slugs: [
      'shop-surprise', 'amie', 'amy', 'lckdn-wire', 'kaeruchi', 'treeo', 'chatgpt-voice', 'granola-crunched', 'pass',
      'binders-decks', 'alma',
    ],
  },
  {
    id: 'buttons',
    label: 'Buttons & menus',
    slugs: ['family-tray', 'alma', 'alyx', 'x-drawer', 'crouton-scaling', 'chatgpt', 'structured', 'cosmos', 'shop'],
  },
  {
    id: 'pages',
    label: 'Swiping pages',
    slugs: [
      'polymarket', 'goat', 'yapa', 'rex', 'pinterest', 'crouton-steps', 'corner-profile', 'ivy', 'psst', 'mrmr',
      'granola-crunched', 'family-nfts', 'structured', 'blinkit',
    ],
  },
  {
    id: 'search',
    label: 'Search & filters',
    slugs: ['airbnb', 'corner-search', 'ssense', 'spotify', 'blinkit'],
  },
  {
    id: 'calendars',
    label: 'Calendars',
    slugs: ['structured', 'timepage', 'lckdn', 'ivy', 'luma', 'airbnb'],
  },
  {
    id: 'chat',
    label: 'Chat & AI',
    slugs: ['chatgpt', 'chatgpt-voice', 'granola-frosty', 'polymarket', 'mrmr', 'alma'],
  },
  {
    id: 'charts',
    label: 'Charts & numbers',
    slugs: ['yapa', 'polymarket', 'amy', 'alyx', 'lckdn', 'crouton-scaling', 'granola-crunched', 'pass'],
  },
  {
    id: 'places',
    label: 'Maps & places',
    slugs: ['corner-search', 'corner-profile', 'places', 'airbnb', 'everyplace', 'luma'],
  },
] as const satisfies readonly { id: string; label: string; slugs: readonly string[] }[];

export type Filter = (typeof filters)[number];
export type FilterId = Filter['id'];

/** The second way in: one group for each app, by name. */
const apps: FilterGroup[] = [...new Set(demos.map((d) => d.app))]
  .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
  .map((app) => {
    const own = demos.filter((d) => d.app === app);
    // "mrmr: local communities" is mrmr on a chip.
    return { id: `app:${app}`, label: app.split(':')[0], slugs: own.map((d) => d.slug), icon: own[0].icon };
  });

/** The third: what it does that you may want to do too, going by the code. */
const effects: FilterGroup[] = [
  {
    id: 'effect:3d',
    label: '3D',
    slugs: ['shop-surprise', 'yapa', 'places', 'ivy', 'binders-decks-gallery', 'binders-decks'],
  },
  {
    id: 'effect:glass',
    label: 'Liquid glass',
    slugs: [
      'structured', 'shop', 'granola-frosty', 'kissaten', 'cosmos', 'amy', 'yapa', 'archiv', 'rex', 'crouton-scaling',
      'crouton-steps', 'luma', 'binders-decks-gallery', 'binders-decks', 'district', 'blinkit', 'chatgpt',
    ],
  },
  {
    id: 'effect:blur',
    label: 'Blur',
    slugs: [
      'airbnb', 'corner-search', 'granola-frosty', 'kissaten', 'amy', 'alyx', 'alyx-onboarding', 'everyplace', 'lckdn',
      'alma', 'pass',
    ],
  },
  {
    id: 'effect:physics',
    label: 'Physics',
    slugs: ['shop-surprise', 'amie', 'amy', 'lckdn-wire', 'chatgpt-voice'],
  },
  {
    id: 'effect:morph',
    label: 'Morphing',
    slugs: [
      'airbnb', 'structured', 'shop', 'cosmos', 'alyx', 'alyx-onboarding', 'places', 'family-tray', 'alma', 'chatgpt',
    ],
  },
  {
    id: 'effect:shaders',
    label: 'Shaders',
    slugs: [
      'shop-surprise', 'granola-crunched', 'goat', 'treeo', 'kaeruchi', 'alyx', 'alyx-onboarding', 'everyplace',
      'chatgpt-voice', 'binders-decks',
    ],
  },
  {
    id: 'effect:text',
    label: 'Moving text',
    slugs: ['kissaten', 'granola-crunched', 'crouton-steps', 'alyx-onboarding', 'eimi'],
  },
  {
    id: 'effect:numbers',
    label: 'Rolling numbers',
    slugs: ['polymarket', 'yapa', 'crouton-scaling', 'alyx', 'pass'],
  },
  {
    id: 'effect:stagger',
    label: 'One by one',
    slugs: ['treeo', 'everyplace', 'alma', 'eimi', 'ivy'],
  },
  {
    id: 'effect:keyboard',
    label: 'Keyboard',
    slugs: ['airbnb', 'granola-frosty', 'polymarket', 'rex', 'chatgpt-voice', 'pass', 'tenten', 'mrmr', 'chatgpt'],
  },
  {
    id: 'effect:haptics',
    label: 'Haptics',
    slugs: ['goat', 'lckdn-wire', 'kaeruchi', 'chatgpt-voice', 'pass', 'chatgpt'],
  },
  {
    id: 'effect:pinch',
    label: 'Pinch',
    slugs: ['rex', 'places', 'timepage', 'binders-decks', 'district'],
  },
  {
    id: 'effect:tilt',
    label: 'Phone tilt',
    slugs: ['amy', 'kaeruchi'],
  },
  {
    id: 'effect:video',
    label: 'Video',
    slugs: ['polymarket', 'kissaten', 'pinterest', 'family-nfts', 'district'],
  },
];

/** The three ways to narrow the gallery down, in the order they are offered. */
export const filterKinds: readonly { id: FilterKind; label: string; groups: readonly FilterGroup[] }[] = [
  { id: 'design', label: 'Design', groups: filters },
  { id: 'app', label: 'App', groups: apps },
  { id: 'effect', label: 'Effect', groups: effects },
];

/** The animations in a group of any kind, in gallery order; all of them without one. */
export function demosIn(id: string | null): Demo[] {
  const group = filterKinds.flatMap((k) => k.groups).find((g) => g.id === id);
  if (!group) return demos;
  return demos.filter((d) => group.slugs.includes(d.slug));
}

/** The design groups an animation is in. */
export function filtersOf(slug: string): Filter[] {
  return filters.filter((f) => (f.slugs as readonly string[]).includes(slug));
}
