/** Everybody in here is made up: players, tournament, viewers, prices. The flags are real. */
export type Side = 0 | 1;

export interface Player {
  name: string;
  short: string;
  rank: number;
  sets: [number, number];
  color: string;
  /** The button's lower edge. */
  edge: string;
  /** Behind the badge in the chat. */
  tint: string;
  flag: number;
  country: string;
  round: boolean;
}

export const PLAYERS: [Player, Player] = [
  {
    name: 'Marcos Ferrol',
    short: 'Ferrol',
    rank: 304,
    sets: [2, 4],
    color: '#B00F23',
    edge: '#860817',
    tint: '#FCE7ED',
    flag: require('@/assets/polymarket/flag-es.webp'),
    country: 'Spain',
    round: false,
  },
  {
    name: 'Bruno Tarqui',
    short: 'Tarqui',
    rank: 114,
    sets: [6, 5],
    color: '#F1270D',
    edge: '#B91A05',
    tint: '#FDEAE6',
    flag: require('@/assets/polymarket/flag-bo.webp'),
    country: 'Bolivia',
    round: true,
  },
];

export const EVENT = 'Riverside Open';

/** The two prices never add up to exactly 100: the difference is the spread. */
export const other = (price: number) => 101 - price;

/** The second player's price in cents, oldest first, and for how many steps it stayed there. */
const PAST: [price: number, steps: number][] = [
  [88, 8], [77, 1], [75, 2], [74, 2], [76, 6], [78, 4], [75, 1], [78, 4], [76, 1], [78, 1], [81, 1], [78, 1], [74, 3], [71, 1], [73, 8],
  [72, 1], [73, 2], [71, 1], [72, 2], [73, 2], [75, 5], [80, 1], [85, 2], [82, 1], [85, 11], [87, 2], [95, 1], [90, 9], [92, 12], [90, 5],
  [88, 4], [85, 1], [89, 5], [92, 2], [94, 3], [92, 3], [94, 6], [96, 15], [94, 5], [96, 4], [94, 2], [96, 4], [94, 6], [92, 1], [94, 3],
  [97, 14],
];
export const HISTORY = PAST.flatMap(([price, steps]) => Array<number>(steps).fill(price));

export interface Viewer {
  name: string;
  side: Side | null;
  stake: number;
  face: number | readonly [string, string];
}

const DROPSHOT: Viewer = { name: 'dropshot4dinner', side: 0, stake: 40, face: ['#E5195E', '#FFB01F'] };
const HERON: Viewer = { name: 'sleepyheron4410', side: 0, stake: 14, face: ['#2FD3F2', '#6A2BEB'] };
const LOB: Viewer = { name: 'lord_of_lobs', side: 1, stake: 299, face: require('@/assets/polymarket/face-bulldog.webp') };
const TIE: Viewer = { name: 'tiebreak_tina', side: 1, stake: 85, face: ['#21C98B', '#1E7BF2'] };
const CLAY: Viewer = { name: 'claydust77', side: 0, stake: 25, face: ['#F7D046', '#F2621F'] };
const NET: Viewer = { name: 'netcordcat', side: 1, stake: 120, face: require('@/assets/polymarket/face-tabby.webp') };

export const ME = { name: 'you', face: ['#3F7BFF', '#24C2E8'] } as const;

export interface Message {
  id: number;
  from: Viewer;
  text: string;
}

type Line = [from: Viewer, text: string];

/** Already said when you walk in, oldest first. */
export const SAID: Line[] = [
  [NET, 'That second serve is a gift'],
  [CLAY, 'He is still in this'],
  [TIE, 'Serving for the match in a minute'],
  [CLAY, 'Ferrol cramp cmon\nBut not a bad one'],
  [DROPSHOT, 'A tight calf or sum'],
  [HERON, 'Wowwwwww'],
  [LOB, 'Yep that’s it'],
];

/** What follows, round and round. */
export const NEXT: Line[] = [
  [DROPSHOT, 'Nah'],
  [TIE, 'Tarqui looks so fresh'],
  [HERON, 'One break and we’re back'],
  [NET, 'That backhand though'],
  [CLAY, 'Holding till the end'],
  [LOB, 'See you at 100'],
  [DROPSHOT, 'What a get!!'],
  [NET, 'New balls please'],
  [HERON, 'My heart can’t take this'],
  [TIE, 'He never misses down the line'],
  [CLAY, 'Come on Marcos'],
  [LOB, 'Told you'],
];

/** The system's own emoji, three at a time, as the app has them. The face steps to the next three. */
export const REACTIONS = [
  ['❤️', '🎉', '🏆'],
  ['🔥', '😂', '👏'],
  ['🎾', '😮', '💪'],
];
