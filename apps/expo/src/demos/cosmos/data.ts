import type { TextStyle } from 'react-native';

type Picture = number;

export type Item = {
  id: string;
  title: string;
  maker: string;
  /** Only things for sale have a price, and with it the Shop button. */
  price?: string;
  was?: string;
  pictures: Picture[];
  /** Height over width of the picture on its page. In the shop's rows everything is cropped to 5:4. */
  ratio: number;
  /** The Shop button's, taken from the picture. */
  color: string;
  /** How the maker writes its name at the top of the page, and what is there instead for a loose picture. */
  mark?: TextStyle;
  header?: string;
  kind: 'home' | 'outdoors' | 'print';
};

export type Brand = { name: string; picture: Picture; mark: TextStyle };
export type Shelf = { title: string; items: Item[] };

export const me = require('@/assets/cosmos/me.webp') as Picture;

// The makers and what they sell are made up; the posters and their artists are real.
const arden: TextStyle = { fontFamily: 'Cosmos-Serif', fontSize: 31, letterSpacing: -1.6 };
const halden: TextStyle = { fontFamily: 'Cosmos-Thin', fontSize: 25, letterSpacing: 5 };
const fell: TextStyle = { fontFamily: 'Cosmos-Heavy', fontSize: 21, letterSpacing: -0.5 };
const press: TextStyle = { fontFamily: 'Cosmos-Condensed', fontSize: 29, letterSpacing: 0.6 };

const THREE_FOUR = 4 / 3;

const outdoors: Item[] = [
  {
    id: 'duck',
    title: 'Harbour Duck Boots',
    maker: 'Fell & Tarn',
    price: '$165',
    pictures: [require('@/assets/cosmos/duck.webp'), require('@/assets/cosmos/duck-close.webp')],
    ratio: THREE_FOUR,
    color: '#8A5A34',
    mark: fell,
    header: 'fell & tarn',
    kind: 'outdoors',
  },
  {
    id: 'tent',
    title: 'Ridge Canvas Tent',
    maker: 'Fell & Tarn',
    price: '$480',
    pictures: [require('@/assets/cosmos/tent.webp'), require('@/assets/cosmos/tent-close.webp')],
    ratio: THREE_FOUR,
    color: '#58627C',
    mark: fell,
    header: 'fell & tarn',
    kind: 'outdoors',
  },
  {
    id: 'chelsea',
    title: 'Shoreline Chelsea Boots',
    maker: 'Fell & Tarn',
    price: '$190',
    was: '$240',
    pictures: [require('@/assets/cosmos/chelsea.webp')],
    ratio: THREE_FOUR,
    color: '#7D735C',
    mark: fell,
    header: 'fell & tarn',
    kind: 'outdoors',
  },
  {
    id: 'mug',
    title: 'Speckled Camp Mug',
    maker: 'Fell & Tarn',
    price: '$24',
    pictures: [require('@/assets/cosmos/mug.webp'), require('@/assets/cosmos/mug-close.webp')],
    ratio: THREE_FOUR,
    color: '#8E6D50',
    mark: fell,
    header: 'fell & tarn',
    kind: 'outdoors',
  },
];

const home: Item[] = [
  {
    id: 'diary',
    title: 'Saddle Diary',
    maker: 'Arden Paper',
    price: '$38',
    pictures: [require('@/assets/cosmos/diary.webp'), require('@/assets/cosmos/diary-close.webp')],
    ratio: THREE_FOUR,
    color: '#A85F43',
    mark: arden,
    header: 'Arden',
    kind: 'home',
  },
  {
    id: 'desk',
    title: 'Alcove Desk',
    maker: 'Arden Furniture',
    price: '$710',
    was: '$835',
    pictures: [
      require('@/assets/cosmos/desk.webp'),
      require('@/assets/cosmos/desk-chair.webp'),
      require('@/assets/cosmos/desk-lamp.webp'),
      require('@/assets/cosmos/desk-top.webp'),
    ],
    ratio: THREE_FOUR,
    color: '#8B7748',
    mark: arden,
    header: 'Arden',
    kind: 'home',
  },
  {
    id: 'lamp',
    title: 'Reach Wall Lamp',
    maker: 'Halden Lys',
    price: '$290',
    pictures: [require('@/assets/cosmos/lamp.webp'), require('@/assets/cosmos/lamp-head.webp')],
    ratio: THREE_FOUR,
    color: '#5F7079',
    mark: halden,
    header: 'HALDEN',
    kind: 'home',
  },
  {
    id: 'stool',
    title: 'Slice Side Table',
    maker: 'Arden Furniture',
    price: '$180',
    pictures: [require('@/assets/cosmos/stool.webp')],
    ratio: THREE_FOUR,
    color: '#6D503D',
    mark: arden,
    header: 'Arden',
    kind: 'home',
  },
];

function poster(id: string, title: string, maker: string, price: string, color: string, picture: Picture): Item {
  return { id, title, maker, price, pictures: [picture], ratio: THREE_FOUR, color, mark: press, header: 'GRAILS PRESS', kind: 'print' };
}

const prints: Item[] = [
  poster('milton', 'May Milton', 'Toulouse-Lautrec, 1895', '$95', '#2E3557', require('@/assets/cosmos/milton.webp')),
  poster('masters', 'Reklame Plakater', 'Paul Fischer, 1897', '$80', '#99763C', require('@/assets/cosmos/masters.webp')),
  poster('sculptress', 'Sculptress', 'Eugène Grasset', '$75', '#A0603F', require('@/assets/cosmos/sculptress.webp')),
  poster('revue', 'La Revue Blanche', 'Pierre Bonnard, 1894', '$90', '#625843', require('@/assets/cosmos/revue.webp')),
  poster('lembree', 'N. Lembrée', 'Théo van Rysselberghe', '$85', '#995A3A', require('@/assets/cosmos/lembree.webp')),
];

function loose(id: string, title: string, maker: string, ratio: number, kind: Item['kind'], picture: Picture): Item {
  return { id, title, maker, pictures: [picture], ratio, color: '#181818', header: maker, kind };
}

/** What people saved next to the things above. */
const related: Item[] = [
  loose('type', 'Late draft', 'Desks', 1.45, 'home', require('@/assets/cosmos/r-type.webp')),
  loose('windowlamp', 'Window light', 'Lighting', 1.4, 'home', require('@/assets/cosmos/r-windowlamp.webp')),
  loose('office', 'Bare room, one desk', 'Desks', 1.5, 'home', require('@/assets/cosmos/r-office.webp')),
  loose('armchair', 'Rust armchair', 'Seating', 1.25, 'home', require('@/assets/cosmos/r-armchair.webp')),
  loose('dining', 'Corner table', 'Rooms', 1.35, 'home', require('@/assets/cosmos/r-dining.webp')),
  loose('butterfly', 'Butterfly chair', 'Seating', 1.33, 'home', require('@/assets/cosmos/r-butterfly.webp')),
  loose('work', 'White task lamp', 'Lighting', 1.3, 'home', require('@/assets/cosmos/r-work.webp')),
  loose('seat', 'Grey easy chair', 'Seating', 1.3, 'home', require('@/assets/cosmos/r-seat.webp')),
  loose('table', 'Shell chairs', 'Seating', 1.2, 'home', require('@/assets/cosmos/r-table.webp')),
  loose('plants', 'Too many plants', 'Rooms', 1.5, 'home', require('@/assets/cosmos/r-plants.webp')),
  loose('warm', 'Enamel pendant', 'Lighting', 1.25, 'home', require('@/assets/cosmos/r-warm.webp')),
  loose('yellow', 'Comb back', 'Seating', 1.4, 'home', require('@/assets/cosmos/r-yellow.webp')),
  loose('loft', 'Loft in Budapest', 'Rooms', 1.33, 'home', require('@/assets/cosmos/r-loft.webp')),
  loose('brick', 'Brick wall', 'Rooms', 1.2, 'home', require('@/assets/cosmos/r-brick.webp')),
  loose('vase', 'Ten in the morning', 'Still lifes', 1.5, 'home', require('@/assets/cosmos/r-vase.webp')),
  loose('library', 'Reading corner', 'Rooms', 1.1, 'home', require('@/assets/cosmos/r-library.webp')),
  loose('peony', 'Peonies', 'Still lifes', 1.4, 'home', require('@/assets/cosmos/r-peony.webp')),
  loose('hike', 'Lacing up', 'Boots', 1.3, 'outdoors', require('@/assets/cosmos/r-hike.webp')),
  loose('workboots', 'Day off', 'Boots', 1.4, 'outdoors', require('@/assets/cosmos/r-workboots.webp')),
  loose('snowtent', 'Snowed in', 'Camp', 1, 'outdoors', require('@/assets/cosmos/r-snowtent.webp')),
  loose('boots', 'Big boots, small boots', 'Boots', 1.25, 'outdoors', require('@/assets/cosmos/r-boots.webp')),
  loose('glamp', 'Lights on', 'Camp', 1.2, 'outdoors', require('@/assets/cosmos/r-glamp.webp')),
  loose('trinkets', 'Don’t just stand there', 'Paper', 1.2, 'print', require('@/assets/cosmos/r-trinkets.webp')),
  loose('books', 'Leather spines', 'Paper', 1.5, 'print', require('@/assets/cosmos/r-books.webp')),
  loose('oldshelf', 'Filing system', 'Paper', 1.45, 'print', require('@/assets/cosmos/r-oldshelf.webp')),
];

export const shelves = {
  gorp: { title: 'Gorp', items: outdoors },
  home: { title: 'Working from home', items: home },
  prints: { title: 'Poster grails', items: prints },
} satisfies Record<string, Shelf>;

export type ShelfId = keyof typeof shelves;

/** Other things and pictures to go under an item's own: its kind first. */
export function moreLike(item: Item): Item[] {
  const all = [...related, ...outdoors, ...home, ...prints].filter((other) => other.id !== item.id);
  const near = all.filter((other) => other.kind === item.kind);
  const far = all.filter((other) => other.kind !== item.kind);
  return [...near, ...far].slice(0, 18);
}

function brand(name: string, picture: Picture, mark: TextStyle): Brand {
  return { name, picture, mark };
}

// Real names, in free typefaces that come near them: see assets/cosmos/SOURCES.md.
const jil = brand('JIL SANDER', require('@/assets/cosmos/b-vase.webp'), { fontFamily: 'Cosmos-Heavy', fontSize: 43, letterSpacing: -1.6 });
const row = brand('THE  ROW', require('@/assets/cosmos/b-chairs.webp'), { fontFamily: 'Cosmos-Thin', fontSize: 42, letterSpacing: 9.5 });
const buck = brand('BUCK MASON', require('@/assets/cosmos/b-store.webp'), { fontFamily: 'Cosmos-Condensed', fontSize: 57, letterSpacing: 3 });
const peak = brand('snow peak', require('@/assets/cosmos/b-tent.webp'), { fontFamily: 'Cosmos-Heavy', fontSize: 40, letterSpacing: -1 });
const hay = brand('HAY', require('@/assets/cosmos/b-yellow.webp'), { fontFamily: 'Cosmos-Heavy', fontSize: 58, letterSpacing: 1 });

/** The tabs hold the same things in another order. The carousel starts on its third card. */
export const tabs: { name: string; brands: Brand[]; order: ShelfId[] }[] = [
  { name: 'All', brands: [jil, row, buck, peak, hay], order: ['gorp', 'home', 'prints'] },
  { name: 'Women’s', brands: [buck, peak, jil, row, hay], order: ['gorp', 'prints', 'home'] },
  { name: 'Men’s', brands: [jil, buck, peak, row, hay], order: ['gorp', 'home', 'prints'] },
  { name: 'Home', brands: [row, jil, hay, buck, peak], order: ['home', 'prints', 'gorp'] },
  { name: 'Brands', brands: [peak, hay, row, buck, jil], order: ['prints', 'gorp', 'home'] },
];
