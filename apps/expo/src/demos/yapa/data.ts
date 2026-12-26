import type { CardId } from './pictures';

/**
 * The cards are real; the prices, sales, dates and grades are made up, apart
 * from the ones legible in the recording, which are kept as they were there.
 */
export type Finish = { name: string; price: number; change: number; shape: number[] };
export type Card = {
  id: CardId;
  name: string;
  set: string;
  number: string;
  rarity: string;
  /** How rare, for sorting. */
  rank: number;
  artist: string;
  hp: number;
  type: 'Metal' | 'Psychic';
  released: string;
  finishes: Finish[];
  /** The finish shown first. */
  main: number;
  /** In your collection. */
  owned?: boolean;
  chase?: string;
};

export type Period = 'Week' | '1M' | 'Max';
export const PERIODS: Period[] = ['Week', '1M', 'Max'];
export const TICKS: Record<Period, [string, string, string]> = {
  Week: ['Nov 14', 'Nov 17', 'Nov 20'],
  '1M': ['Oct 21', 'Nov 5', 'Nov 20'],
  Max: ['Nov 2025', 'May', 'Nov 20'],
};

/** A repeatable random number from a word. */
function seeded(word: string) {
  let s = 7;
  for (let i = 0; i < word.length; i++) s = (s * 31 + word.charCodeAt(i)) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Prices that sit still for a few days and then move, heading the way the badge says. */
function walk(word: string, change: number, n = 31) {
  const rnd = seeded(word);
  const out: number[] = [];
  let v = 0;
  let hold = 0;
  for (let i = 0; i < n; i++) {
    if (hold > 0) hold -= 1;
    else {
      v += (rnd() - 0.5) * 0.7;
      if (rnd() < 0.35) hold = 1 + Math.floor(rnd() * 3);
    }
    out.push(v);
  }
  // Lean the whole line so that it ends on the right side of where it began.
  const lean = Math.sign(change || 1) * (0.55 + rnd() * 0.5) - (out[n - 1] - out[0]);
  const leaned = out.map((x, i) => x + (lean * i) / (n - 1));
  const lo = Math.min(...leaned);
  const hi = Math.max(...leaned);
  return leaned.map((x) => (x - lo) / (hi - lo));
}

/** Read off the recording's charts twice a day, in points down from the panel's top edge. */
const traced = (ys: number[]) => {
  const lo = Math.max(...ys);
  const hi = Math.min(...ys);
  return ys.map((y) => (lo - y) / (lo - hi));
};

const f = (card: string, name: string, price: number, change: number, shape?: number[]): Finish => ({
  name,
  price,
  change,
  shape: shape ? traced(shape) : walk(card + name, change),
});

export const cards: Card[] = [
  {
    id: 'roaring-skies-42', name: 'Jirachi', set: 'Roaring Skies', number: '42', rarity: 'Rare Holo', rank: 3, artist: 'Sanosuke Sakuma',
    hp: 70, type: 'Metal', released: 'May 6, 2015', main: 1,
    finishes: [f('rs', 'Reverse Holofoil', 17.4, 3.1), f('rs', 'Holofoil', 12.95, 5.2)],
  },
  {
    id: 'celebration-102', name: 'Jirachi EX', set: '30th Celebration', number: '102', rarity: 'Double Rare', rank: 5, artist: '5ban Graphics',
    hp: 160, type: 'Metal', released: 'Sep 16, 2026', main: 0,
    finishes: [f('c1', 'Holofoil', 0.48, -11.1)],
  },
  {
    id: 'celebration-155', name: 'Jirachi EX', set: '30th Celebration', number: '155', rarity: 'Special Illustration Rare', rank: 9, artist: 'Akira Egawa',
    hp: 160, type: 'Metal', released: 'Sep 16, 2026', main: 0,
    finishes: [f('c2', 'Holofoil', 27.72, 8.4)],
  },
  {
    id: 'stellar-crown-98', name: 'Jirachi', set: 'Stellar Crown', number: '98', rarity: 'Uncommon', rank: 1, artist: 'Kuroimori',
    hp: 80, type: 'Metal', released: 'Sep 13, 2024', main: 1,
    finishes: [
      f('sc', 'Reverse Holofoil', 0.38, 2.7),
      f('sc', 'Normal', 0.26, 13, [250, 240, 230, 224, 222, 222, 222, 222, 222, 222, 222, 222, 222, 224, 241, 267, 280, 283, 283, 283, 283, 283, 283, 280, 262, 231, 206, 181, 164, 162, 162, 162, 162, 162, 162, 162, 162, 165, 176, 189, 201, 214, 222, 222, 222, 222, 218, 200, 175, 149, 125, 110, 118, 131, 144, 156, 153, 141, 128, 116, 103]),
    ],
  },
  {
    id: 'paradox-rift-126', name: 'Jirachi', set: 'Paradox Rift', number: '126', rarity: 'Common', rank: 0, artist: 'Naoyo Kimura',
    hp: 70, type: 'Metal', released: 'Nov 3, 2023', main: 2,
    finishes: [
      f('pr', 'Cosmos Holofoil', 0.61, -3.2),
      f('pr', 'Reverse Holofoil', 0.37, 5.7),
      f('pr', 'Normal', 0.23, 4.5, [283, 283, 281, 277, 271, 262, 252, 240, 218, 201, 198, 204, 210, 216, 219, 215, 208, 202, 195, 182, 162, 143, 123, 107, 102, 102, 102, 102, 102, 102, 102, 102, 102, 102, 102, 102, 102, 104, 109, 116, 122, 128, 132, 132, 132, 132, 134, 143, 156, 168, 181, 191, 192, 192, 192, 192, 197, 203, 209, 212, 215]),
    ],
  },
  {
    id: 'silver-tempest-120', name: 'Radiant Jirachi', set: 'Silver Tempest', number: '120', rarity: 'Radiant Rare', rank: 6, artist: 'Ryuta Fuse',
    hp: 90, type: 'Metal', released: 'Nov 11, 2022', main: 1,
    finishes: [
      f('st', 'Play Pokemon Stamp', 3.85, 1.9),
      f('st', 'Holofoil', 2.54, -4.9, [102, 106, 108, 112, 116, 133, 164, 195, 222, 245, 261, 272, 278, 278, 274, 264, 246, 222, 210, 204, 204, 206, 206, 208, 214, 222, 240, 254, 260, 261, 261, 256, 246, 232, 214, 203, 192, 186, 189, 196, 202, 210, 220, 238, 255, 266, 272, 275, 278, 281, 283, 283, 281, 277, 272, 267, 256, 235, 204, 187, 170]),
    ],
  },
  {
    id: 'astral-radiance-170', name: 'Jirachi V', set: 'Astral Radiance', number: '170', rarity: 'Ultra Rare', rank: 7, artist: 'N-DESIGN Inc.',
    hp: 180, type: 'Psychic', released: 'May 27, 2022', main: 0, owned: true, chase: '#5 Chase',
    finishes: [f('ar', 'Holofoil', 24.73, -2.1, [160, 200, 215, 216, 216, 218, 239, 262, 276, 283, 283, 280, 272, 258, 239, 219, 201, 199, 198, 198, 188, 156, 125, 105, 98, 97, 103, 120, 141, 147, 146, 143, 140, 138, 138, 138, 138, 138, 138, 138, 138, 148, 160, 165, 164, 153, 135, 126, 123, 125, 131, 136, 138, 153, 183, 201, 204, 206, 208, 211, 215])],
  },
  {
    id: 'vivid-voltage-119', name: 'Jirachi', set: 'Vivid Voltage', number: '119', rarity: 'Amazing Rare', rank: 6, artist: 'Sanosuke Sakuma',
    hp: 70, type: 'Metal', released: 'Nov 13, 2020', main: 0,
    finishes: [f('vv', 'Holofoil', 10.88, 27.7, [283, 283, 281, 278, 274, 269, 263, 257, 251, 246, 241, 236, 230, 225, 221, 219, 217, 215, 210, 199, 189, 187, 181, 174, 164, 151, 143, 142, 144, 152, 157, 159, 157, 150, 140, 125, 110, 102, 96, 95, 96, 100, 110, 112, 109, 112, 121, 125, 125, 127, 130, 132, 132, 129, 121, 115, 109, 104, 101, 99, 100])],
  },
  {
    id: 'promo-swsh299', name: 'Jirachi V', set: 'SWSH Black Star Promos', number: 'SWSH299', rarity: 'Promo', rank: 4, artist: 'N-DESIGN Inc.',
    hp: 180, type: 'Psychic', released: 'Aug 11, 2023', main: 0,
    finishes: [
      f('p2', 'Holofoil', 6.77, 6.6, [240, 240, 240, 240, 239, 233, 226, 217, 211, 207, 205, 204, 200, 193, 187, 185, 185, 185, 185, 185, 185, 185, 183, 179, 175, 173, 172, 171, 184, 224, 270, 283, 283, 283, 273, 250, 224, 213, 206, 212, 217, 190, 163, 158, 158, 158, 151, 138, 124, 119, 117, 112, 107, 106, 106, 106, 107, 109, 111, 107, 103]),
      f('p2', 'Jumbo', 3.31, -1.8),
    ],
  },
  {
    id: 'unified-minds-79', name: 'Jirachi GX', set: 'Unified Minds', number: '79', rarity: 'Rare Holo GX', rank: 5, artist: '5ban Graphics',
    hp: 160, type: 'Psychic', released: 'Aug 2, 2019', main: 0,
    finishes: [f('u1', 'Holofoil', 14.78, 3.6)],
  },
  {
    id: 'unified-minds-79a', name: 'Jirachi GX', set: 'Unified Minds', number: '79a', rarity: 'Ultra Rare', rank: 7, artist: '5ban Graphics',
    hp: 160, type: 'Psychic', released: 'Aug 2, 2019', main: 0,
    finishes: [f('u2', 'Holofoil', 13.51, -6.3)],
  },
  {
    id: 'team-up-99', name: 'Jirachi', set: 'Team Up', number: '99', rarity: 'Rare Holo', rank: 3, artist: 'HYOGONOSUKE',
    hp: 70, type: 'Metal', released: 'Feb 1, 2019', main: 1,
    finishes: [f('tu', 'Reverse Holofoil', 13.9, 1.4), f('tu', 'Holofoil', 13.32, 9.2)],
  },
  {
    id: 'celestial-storm-97', name: 'Jirachi Prism Star', set: 'Celestial Storm', number: '97', rarity: 'Prism Star', rank: 6, artist: 'Kouki Saitou',
    hp: 80, type: 'Metal', released: 'Aug 3, 2018', main: 0,
    finishes: [f('cs', 'Holofoil', 53.46, -1.2)],
  },
  {
    id: 'shining-legends-42', name: 'Shining Jirachi', set: 'Shining Legends', number: '42', rarity: 'Shining Rare', rank: 8, artist: 'Shigenori Negishi',
    hp: 70, type: 'Psychic', released: 'Oct 6, 2017', main: 0,
    finishes: [f('sl', 'Holofoil', 40.36, 12.4)],
  },
  {
    id: 'promo-sm161', name: 'Jirachi', set: 'SM Black Star Promos', number: 'SM161', rarity: 'Promo', rank: 4, artist: 'Mizue',
    hp: 70, type: 'Metal', released: 'Feb 1, 2019', main: 0,
    finishes: [f('ps', 'Holofoil', 36.07, 4.8)],
  },
];

export const dollars = (v: number) => (v >= 100 ? `$${Math.round(v).toLocaleString('en-US')}` : `$${v.toFixed(2)}`);
export const percent = (v: number) => `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(1)}%`;
export const subtitle = (c: Card) => `${c.set} #${c.number}`;
export const priceOf = (c: Card) => c.finishes[c.main].price;

/** The line is drawn through this many points, whatever the period, so that any chart can turn into any other. */
export const SAMPLES = 121;

export type Series = {
  /** 0 at the period's low, 1 at its high, SAMPLES of them. */
  line: number[];
  /** The days themselves, for the finger. */
  days: number[];
  price: number;
  change: number;
  low: number;
  high: number;
  /** Half-way between the two, where the dashed line goes. */
  middle: number;
};

/** A curve through the days that never overshoots one (Fritsch and Carlson's). */
function resample(ys: number[]) {
  const n = ys.length;
  const d = ys.slice(1).map((y, i) => y - ys[i]);
  const m = ys.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return Array.from({ length: SAMPLES }, (_, k) => {
    const x = (k / (SAMPLES - 1)) * (n - 1);
    const i = Math.min(n - 2, Math.floor(x));
    const t = x - i;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * m[i] + (3 * t2 - 2 * t3) * ys[i + 1] + (t3 - t2) * m[i + 1];
  });
}

const made = new Map<string, Series>();

export function seriesFor(card: Card, finish: number, period: Period): Series {
  const key = `${card.id}/${finish}/${period}`;
  const had = made.get(key);
  if (had) return had;
  const { price, change: month, shape: monthly, name } = card.finishes[finish];
  const rnd = seeded(key);
  const change = period === '1M' ? month : Math.round((month * (period === 'Week' ? 0.3 : 2.4) + (rnd() - 0.4) * (period === 'Week' ? 4 : 30)) * 10) / 10 || 0.4;
  const shape = period === '1M' ? monthly : walk(card.id + name + period, change, period === 'Week' ? 7 : 53);
  const n = shape.length;
  const line = resample(shape);
  /** One stop for the finger per day, or per week over the longest period. */
  const stops = period === '1M' ? 31 : n;
  // Two points are known, today's price and what it was, and they fix the scale.
  const start = price / (1 + change / 100);
  const span = Math.abs(price - start) / Math.max(0.12, Math.abs(shape[n - 1] - shape[0]));
  const low = Math.max(price * 0.2, price - span * shape[n - 1]);
  const high = low + span;
  const series: Series = {
    line,
    days: Array.from({ length: stops }, (_, i) => (i === stops - 1 ? price : low + span * line[Math.round((i / (stops - 1)) * (SAMPLES - 1))])),
    price,
    change,
    low,
    high: Math.max(high, price),
    middle: (low + Math.max(high, price)) / 2,
  };
  made.set(key, series);
  return series;
}

export type Sale = { grade: string; date: string; price: number };
const SALE_DATES = ['Nov 16', 'Nov 10', 'Oct 29', 'Oct 22', 'Oct 21'];

export type Grade = { grade: string; price: number; population: number };

const extras = new Map<CardId, { sales: Sale[]; grades: Grade[] }>();

/** Graded prices and the last few sales, in keeping with what the card goes for. */
export function extrasFor(card: Card) {
  const had = extras.get(card.id);
  if (had) return had;
  const rnd = seeded(card.id);
  const raw = priceOf(card);
  const ten = card.id === 'promo-swsh299' ? 660 : Math.round((raw * 3.2 + 24) * (0.85 + rnd() * 0.5));
  const nine = Math.round((raw * 1.1 + 5) * 100) / 100;
  const grades: Grade[] = [
    { grade: 'PSA 10', price: ten, population: 180 + Math.floor(rnd() * 2400) },
    { grade: 'CGC 10', price: ten * 0.62, population: 60 + Math.floor(rnd() * 500) },
    { grade: 'BGS 9.5', price: ten * 0.44, population: 12 + Math.floor(rnd() * 90) },
    { grade: 'PSA 9', price: Math.max(nine * 1.4, ten * 0.2), population: 220 + Math.floor(rnd() * 1600) },
    { grade: 'CGC 9', price: nine, population: 40 + Math.floor(rnd() * 300) },
  ];
  const sales: Sale[] =
    card.id === 'promo-swsh299'
      ? [
          { grade: 'CGC 9', date: 'Nov 16', price: 7.51 },
          { grade: 'PSA 10', date: 'Nov 10', price: 660 },
          { grade: 'PSA 10', date: 'Oct 29', price: 661 },
          { grade: 'CGC 9', date: 'Oct 22', price: 6.06 },
          { grade: 'PSA 10', date: 'Oct 21', price: 660 },
        ]
      : SALE_DATES.map((date) => {
          const g = grades[[0, 0, 3, 4][Math.floor(rnd() * 4)]];
          return { grade: g.grade, date, price: g.price * (0.94 + rnd() * 0.12) };
        });
  const made = { sales, grades };
  extras.set(card.id, made);
  return made;
}

export type Sort = 'Newest' | 'Rarity' | 'Chase' | 'Price';
const MONTHS = 'JanFebMarAprMayJunJulAugSepOctNovDec';
/** "May 6, 2015" as 20150506. By hand: Hermes doesn't read dates written like that. */
function when(released: string) {
  const [month, day, year] = released.replace(',', '').split(' ');
  return Number(year) * 10000 + (MONTHS.indexOf(month) / 3 + 1) * 100 + Number(day);
}

/**
 * The order the grid and the pager share, as places in `cards`. Browsing by
 * rarity or by date starts with the card you own, as the app does; the two
 * that go by price are only by price.
 */
export function sorted(by: Sort) {
  const all = cards.map((_, i) => i);
  const yours = (i: number) => (cards[i].owned ? 1 : 0);
  if (by === 'Rarity') return all.sort((a, b) => yours(b) - yours(a) || cards[b].rank - cards[a].rank || a - b);
  if (by === 'Newest') return all.sort((a, b) => yours(b) - yours(a) || when(cards[b].released) - when(cards[a].released) || a - b);
  if (by === 'Chase') return all.sort((a, b) => priceOf(cards[b]) - priceOf(cards[a]));
  return all.sort((a, b) => priceOf(cards[a]) - priceOf(cards[b]));
}
