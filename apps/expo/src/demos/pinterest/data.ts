import type { ImageSource } from 'expo-image';

import { pictures } from './pictures';

export type Person = { name: string; photo: ImageSource | number };

export type Ad = {
  name: string;
  /** Second line, for ads without a logo. */
  line?: string;
  logo?: ImageSource | number;
  cta?: 'Install' | 'Shop now';
};

export type Pin = {
  id: string;
  image: ImageSource | number;
  /** Height over width. */
  ratio: number;
  title: string;
  author: Person;
  likes: number;
  /** Shown under the pin in the grid. */
  caption?: string;
  /** Has the little save button on its corner. */
  badge?: boolean;
  /** Links to a site. */
  visit?: boolean;
  /** Plays the clip over its picture. */
  video?: boolean;
  /** As wide as both columns. */
  wide?: boolean;
  /** Has more than one picture: draws the page dots. */
  dots?: boolean;
  ad?: Ad;
  /** Two smaller pictures under the main one. */
  collection?: (ImageSource | number)[];
};

export type Board = {
  id: string;
  name: string;
  /** Every tab but "All" opens with one. */
  cover?: ImageSource | number;
  /** The two colours of the ball you pull down. */
  ball: [string, string];
  pins: Pin[];
};

export const shoppingClip = require('@/assets/pinterest/shopping.mp4');

const p = pictures;

const mara: Person = { name: 'Mara Ellison', photo: p['face-mara'].image };
const theo: Person = { name: 'Theo Lindqvist', photo: p['face-theo'].image };
const ines: Person = { name: 'Inês Carvalho', photo: p['face-ines'].image };
const joel: Person = { name: 'Joel Okafor', photo: p['face-joel'].image };
const saki: Person = { name: 'Studio Nagare', photo: p['face-saki'].image };
const rufus: Person = { name: 'Rufus Hale', photo: p['face-rufus'].image };

type Picture = keyof typeof pictures;
type Extra = Partial<Omit<Pin, 'id' | 'image' | 'ratio' | 'title' | 'author' | 'likes'>>;

/** The made-up part of a pin: what it's called, who saved it, how many liked it. */
const pin = (id: Picture, title: string, author: Person, likes: number, extra: Extra = {}): Pin => ({
  id,
  image: p[id].image,
  ratio: p[id].ratio,
  title,
  author,
  likes,
  ...extra,
});
const saved = (id: Picture, title: string, author: Person, likes: number, extra: Extra = {}) =>
  pin(id, title, author, likes, { badge: true, ...extra });

export const boards: Board[] = [
  {
    id: 'all',
    name: 'All',
    ball: ['#F4EFE6', '#D4402F'],
    pins: [
      pin('lockscreen', 'Lockscreen study: evening light', saki, 214, { caption: 'Lockscreen study: evening light', visit: true }),
      pin('capsules', 'Brutalist towers', theo, 1032, { caption: 'Brutalist towers' }),
      pin('grado', 'Day 6/30 with a quieter pair', joel, 46, { caption: 'day 6/30 with a quieter...', dots: true, visit: true }),
      pin('green-lenses', 'Green lenses, red jacket', mara, 87),
      pin('shopping', 'The Sunday rail', rufus, 9, {
        video: true,
        wide: true,
        ad: { name: 'Halden Arcade', line: 'Second-hand Sundays' },
      }),
      pin('red-phone', 'Splash screen in red', saki, 53, { visit: true }),
      pin('basket-chair', 'Shell chair, seagrass basket', ines, 310),
      pin('crossing', 'Cross a city like you live there', rufus, 12, {
        ad: { name: 'Kerb: city walks', logo: p.dots.image, cta: 'Install' },
      }),
      pin('sevenfriday', 'A watch that shows its workings', rufus, 31, {
        ad: { name: 'Ostrander', line: 'Made to be worn out', cta: 'Shop now' },
      }),
      pin('shibuya', 'Shibuya after the last train', saki, 742, { caption: 'Shibuya after the last train' }),
      pin('red-typewriter', 'Red portable, 1970s', theo, 158),
      pin('spiral-stairs', 'Looking down, ninth floor', theo, 495, { caption: 'Looking down, ninth floor' }),
      pin('black-chair', 'Black shell on dowel legs', ines, 122),
      pin('yellow-shirt', 'Yellow over everything', mara, 268),
      pin('instax', 'Instant camera, front on', joel, 77, { visit: true }),
      pin('red-headphones', 'Between two songs', joel, 64),
    ],
  },
  {
    id: 'halfplastic',
    name: 'halfplastic',
    cover: p['cover-halfplastic'].image,
    ball: ['#D9D352', '#B9B33C'],
    pins: [
      saved('fern-phone', 'Fern, through a phone', saki, 53),
      saved('black-phone', 'Matte black, both cameras', joel, 2, { visit: true }),
      pin('mockup-hand', 'Hand and phone mockup', rufus, 18, {
        ad: { name: 'Paper Supply', line: 'Phone mockup kit' },
        collection: [p.controller.image, p.cassette.image],
      }),
      saved('tokyo-tower', 'Tokyo Tower, no clouds', saki, 318),
      saved('headphones-brown', 'Walnut and leather', joel, 205),
      saved('apple-watch', 'Nightstand mode', joel, 96),
      saved('orange-frames', 'Frames on orange', mara, 41, { visit: true }),
      saved('night-photo', 'City through a viewfinder', saki, 388),
      saved('polaroid', 'Waiting for it to appear', ines, 73),
      saved('headphones-white', 'Studio pair on white', joel, 119, { visit: true }),
      saved('toy-machines', 'Capsule machines, Akihabara', saki, 231),
      saved('dark-controller', 'Controller in the dark', theo, 140, { visit: true }),
    ],
  },
  {
    id: 'gym',
    name: 'Gym',
    cover: p['cover-gym'].image,
    ball: ['#7FB2FF', '#2D5BD0'],
    pins: [
      saved('boxer', 'Best of three', mara, 127),
      saved('dumbbells', 'A pair of eights', theo, 58),
      saved('starting-blocks', 'On your marks', joel, 204),
      saved('bars', 'Outdoor bars, noon', joel, 176, { visit: true }),
      pin('trainers', 'Trainers for every floor', rufus, 22, {
        ad: { name: 'Fieldhouse', line: 'Trainers for every floor', cta: 'Shop now' },
      }),
      saved('lockers', 'Locker 38', theo, 91),
      saved('wraps', 'Wrapped and ready', joel, 340),
      saved('pink-court', 'The pink court', ines, 612),
      saved('sprint', 'Last interval', mara, 88),
      saved('sparring', 'Sparring, Aubervilliers', theo, 253),
      saved('mirror', 'Dumbbell rack, late', mara, 69, { visit: true }),
      saved('hoop', 'Hoop and nothing else', ines, 415),
      saved('braid', 'Game face', mara, 137),
      saved('roof-run', 'Rooftop laps', theo, 52),
    ],
  },
  {
    id: 'website',
    name: 'Website',
    cover: p['cover-website'].image,
    ball: ['#EDEDED', '#8A8A8A'],
    pins: [
      saved('letters', 'Keys worth clicking', saki, 84, { visit: true }),
      saved('grid-teal', 'Grid system', theo, 519),
      saved('love-not-love', 'Type that turns a corner', ines, 233),
      saved('golf-ball', 'Hero section, Madrid', theo, 161),
      saved('workroom', 'Script over grid', saki, 97, { visit: true }),
      pin('ebbs', 'Sites without a template', rufus, 14, {
        ad: { name: 'Tessera', line: 'Sites without a template' },
      }),
      saved('brick-fold', 'Brick, folded', theo, 288),
      saved('white-spiral', 'Scroll-driven', ines, 176),
      saved('jacket-gallery', 'One thing on the page', mara, 345),
      saved('ramp', 'Empty state', saki, 62, { visit: true }),
      saved('white-scales', 'White on white', theo, 207),
      saved('silos', 'Above the fold', theo, 78),
    ],
  },
  {
    id: 'vintage',
    name: 'Machet vintage',
    cover: p['cover-vintage'].image,
    ball: ['#E8B45A', '#8C3B2A'],
    pins: [
      saved('teal-denim', 'Teal denim, both halves', mara, 142),
      saved('shirts', 'The good end of the rail', ines, 96, { visit: true }),
      saved('silver-camera', 'Rangefinder in its case', joel, 187),
      saved('green-coupe', 'Racing green', rufus, 731),
      saved('fur', 'Collar up', mara, 54),
      saved('vintage-neon', 'Open late', saki, 266),
      pin('gold-watch', 'Pre-owned, serviced', rufus, 11, {
        ad: { name: 'Second Hand Time', line: 'Pre-owned, serviced', cta: 'Shop now' },
      }),
      saved('thrift', 'Thrift shop scarf', ines, 312),
      saved('orange-vinyl', 'Orange pressing', joel, 148),
      saved('flower-boots', 'Flower boots', mara, 93, { visit: true }),
      saved('paris-corner', 'Three friends, Paris', rufus, 508),
      saved('blue-typewriter', 'Blue portable and a friend', theo, 71),
      saved('cream-car', 'Cream saloon, Bengaluru', rufus, 224),
      saved('swallows', 'Swallow print shirt', ines, 65),
    ],
  },
];

const everyPin = boards.flatMap((b) => b.pins);
export const pinById: Record<string, Pin> = Object.fromEntries(everyPin.map((one) => [one.id, one]));

/** Already in Saved when you arrive. */
export const savedAtStart: string[] = ['spiral-stairs', 'yellow-shirt', 'red-typewriter', 'instax', 'shibuya', 'basket-chair'];

const MORE = 10;

/**
 * What goes under an open pin: its neighbours on the board it came from, mixed
 * with the next board along.
 */
export function moreLike(pin: Pin): Pin[] {
  const at = Math.max(0, boards.findIndex((b) => b.pins.some((one) => one.id === pin.id)));
  const near = boards[at].pins.filter((one) => one.id !== pin.id && !one.ad);
  const next = boards[(at + 1) % boards.length].pins.filter((one) => !one.ad);
  // Start somewhere else for each pin, so two in a row don't lead to the same place.
  const offset = near.length ? pin.likes % near.length : 0;
  const mixed: Pin[] = [];
  for (let i = 0; mixed.length < MORE && i < near.length + next.length; i++) {
    const from = i % 2 ? near : next;
    const one = from[(offset + (i >> 1)) % from.length];
    if (!mixed.some((m) => m.id === one.id)) mixed.push({ ...one, wide: undefined, caption: undefined, dots: undefined });
  }
  return mixed;
}
