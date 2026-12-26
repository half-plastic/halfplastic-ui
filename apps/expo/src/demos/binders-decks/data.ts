import { CARDS } from './cards.generated';

export type Ink = 'Amber' | 'Amethyst' | 'Emerald' | 'Ruby' | 'Sapphire' | 'Steel';
export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Super Rare' | 'Legendary' | 'Enchanted';

/** A stretch of rules text: keyword, ABILITY NAME, (reminder text) or plain. */
export type Run = { t: string; s: 'kw' | 'name' | 'rem' | 'plain' };

export type Card = {
  id: string;
  name: string;
  /** "Causing an Uproar"; actions and items have none. */
  version: string | null;
  type: string;
  typeLine: string;
  ink: Ink;
  cost: number;
  inkable: boolean;
  rarity: Rarity;
  setName: string;
  setCode: string;
  number: number;
  strength: number | null;
  willpower: number | null;
  lore: number | null;
  story: string | null;
  artist: string | null;
  flavor: string | null;
  /** One entry per paragraph of rules text. */
  text: Run[][];
  /** Vivid colour pulled from the art; lights the screen behind the card. */
  glow: string;
  /** Made-up market price, in dollars. */
  price: number;
  image: number;
  thumb: number;
};

export { CARDS };

/** The Cards demo: the first fifteen, opening on Lilo. */
export const SHOWCASE = CARDS.slice(0, 15);
export const START_INDEX = 4;

export type Binder = {
  id: string;
  name: string;
  cards: Card[];
  /** What the binder's label claims it holds: "50/100". The demo only has `cards`. */
  count: string;
  pinned?: boolean;
};

export type Deck = {
  id: string;
  name: string;
  cover: Card;
  inks: Ink[];
  format: string;
  size: number;
  pinned?: boolean;
};

const RARITY_ORDER: Rarity[] = ['Enchanted', 'Legendary', 'Super Rare', 'Rare', 'Uncommon', 'Common'];
const byName = (a: Card, b: Card) => a.name.localeCompare(b.name);
const pick = (test: (c: Card) => boolean) => CARDS.filter(test).sort(byName);

export const BINDERS: Binder[] = [
  { id: 'trades', name: 'Trades', count: '50/100', pinned: true, cards: CARDS.filter((_, i) => i % 3 === 1) },
  { id: 'binder', name: 'Binder', count: '3', cards: pick((c) => c.rarity === 'Common').slice(0, 3) },
  {
    id: 'bulk-rares',
    name: 'Bulk Rares',
    count: '30/500',
    cards: pick((c) => c.rarity === 'Rare' || c.rarity === 'Uncommon'),
  },
  { id: 'enchanted', name: 'Enchanted', count: '10/100', cards: pick((c) => c.rarity === 'Enchanted') },
  {
    id: 'legends',
    name: 'Legendaries',
    count: '49/100',
    cards: pick((c) => c.rarity === 'Legendary' || c.rarity === 'Super Rare'),
  },
  { id: 'songs', name: 'Songs & Actions', count: '42/100', cards: pick((c) => c.type === 'Action') },
  { id: 'floodborn', name: 'Floodborn', count: '33/100', cards: pick((c) => c.typeLine.includes('Floodborn')) },
  {
    id: 'sapphire',
    name: 'Sapphire Staples',
    count: '28/100',
    cards: pick((c) => c.ink === 'Sapphire' || c.ink === 'Steel'),
  },
];

/** Everything, rarest first: what "View All Cards" opens. */
export const ALL_CARDS: Binder = {
  id: 'all',
  name: 'All Cards',
  count: '558',
  cards: [...CARDS].sort((a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity) || byName(a, b)),
};

const card = (id: string) => CARDS.find((c) => c.id === id) ?? CARDS[0];

export const DECKS: Deck[] = [
  { id: 'tempo', name: 'Hades Tempo', cover: card('147'), inks: ['Sapphire', 'Amethyst'], format: 'Core', size: 60, pinned: true },
  { id: 'aggro', name: 'Ruby Rush', cover: card('2315'), inks: ['Ruby', 'Amber'], format: 'Core', size: 60 },
  { id: 'songs', name: 'Sing Together', cover: card('901'), inks: ['Amethyst', 'Steel'], format: 'Infinity', size: 61 },
  { id: 'ramp', name: 'Emerald Ramp', cover: card('2693'), inks: ['Emerald', 'Sapphire'], format: 'Core', size: 60 },
];

export function binderValue(b: Binder) {
  return b.cards.reduce((sum, c) => sum + c.price, 0);
}

export function money(n: number) {
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** The whole collection by rarity: the box's label and the panel under it. */
export const COLLECTION: {
  total: number;
  value: number;
  change: number;
  rows: { rarity: Rarity; count: number; value: number }[];
} = {
  total: 558,
  value: 10941.44,
  change: -1.4,
  rows: [
    { rarity: 'Common', count: 212, value: 46.35 },
    { rarity: 'Uncommon', count: 148, value: 73.7 },
    { rarity: 'Rare', count: 131, value: 412.08 },
    { rarity: 'Super Rare', count: 41, value: 286.42 },
    { rarity: 'Legendary', count: 19, value: 698.89 },
    { rarity: 'Enchanted', count: 7, value: 9424 },
  ],
};
