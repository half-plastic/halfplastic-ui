import type { ImageSource } from 'expo-image';

import type { FaceName } from '../faces';
import { C, T } from './photos';

/** Everyone and everything in here is made up. Only the cities are real. */
export const PERSON = {
  name: 'jory',
  portrait: require('@/assets/corner/profile/portrait.webp') as ImageSource,
  /** A small crop of the portrait. */
  face: require('@/assets/corner/profile/face.webp') as ImageSource,
  following: '214',
  followers: '58k',
  mutual: 5,
  friends: ['locs', 'street', 'curly'] satisfies FaceName[],
  rank: 14,
  streak: 63,
  moves: ['NYC', 'SF', 'TO'],
  bio: 'window seat person',
};

export const CITIES = ['all', 'new york', 'san francisco', 'toronto'] as const;
export type City = (typeof CITIES)[number];

export type Tally = { common: number; all: number; want: number; loved: number; photos: number; lists: number; saved: number };
export const TALLIES: Record<City, Tally> = {
  all: { common: 3, all: 1486, want: 812, loved: 164, photos: 968, lists: 46, saved: 38 },
  'new york': { common: 2, all: 713, want: 305, loved: 88, photos: 402, lists: 18, saved: 11 },
  'san francisco': { common: 1, all: 268, want: 121, loved: 31, photos: 187, lists: 9, saved: 6 },
  toronto: { common: 0, all: 341, want: 96, loved: 37, photos: 214, lists: 8, saved: 5 },
};

export type List = { name: string; cover: ImageSource; places: number; city?: City; shared?: boolean; by?: string };

/** Four to a page: top left, top right, bottom left, bottom right. It opens on the fourth page. */
export const LISTS: List[] = [
  { name: 'osaka, no sleep', cover: C.dotonbori, places: 21 },
  { name: 'hawker centres', cover: C.hawkers, places: 9 },
  { name: 'dim sum sundays', cover: C.dimsum, places: 7, city: 'toronto' },
  { name: 'toronto, but indoors', cover: C.ago, places: 12, city: 'toronto' },

  { name: 'martinis, ranked', cover: C.bartenders, places: 18, city: 'new york' },
  { name: 'visitors in town', cover: C.dumbodusk, places: 26, city: 'new york', shared: true },
  { name: 'fog walks', cover: C.birds, places: 8, city: 'san francisco' },
  { name: 'crate digging', cover: C.crates, places: 11, city: 'new york' },

  { name: 'diners forever', cover: C.carnegie, places: 14, city: 'new york' },
  { name: 'sf mornings', cover: C.thankyou, places: 10, city: 'san francisco' },
  { name: 'along the 501', cover: C.streetcar, places: 17, city: 'toronto', shared: true },
  { name: 'burgers, finally', cover: C.burger, places: 5, city: 'san francisco' },

  { name: 'slices worth\nthe line', cover: C.margherita, places: 6, city: 'new york' },
  { name: 'late cafes, nyc', cover: C.readcafe, places: 9, city: 'new york' },
  { name: 'hell’s kitchen', cover: C.finecoffee, places: 43, city: 'new york' },
  { name: 'toronto coffee', cover: C.threecups, places: 32, city: 'toronto', shared: true },

  { name: 'east end gems', cover: C.pinkmoon, places: 28, city: 'toronto', shared: true },
  { name: 'oyster hour', cover: C.oysters, places: 7, city: 'new york' },
  { name: 'sf with friends', cover: C.twoatsunset, places: 164, city: 'san francisco' },
  { name: 'hot pot nights\n(bring six)', cover: C.hotpot, places: 4, city: 'toronto' },

  { name: 'corner\nmarkets', cover: C.market, places: 6, city: 'new york' },
  { name: 'dancing, properly', cover: C.danceclub, places: 15, city: 'new york' },
  { name: 'canaries', cover: C.moonhill, places: 8 },
  { name: 'drives with\nno point', cover: C.fogcar, places: 3, city: 'san francisco' },

  { name: 'paris bookshops', cover: C.bookshop, places: 13 },
  { name: 'fish markets', cover: C.fishcrates, places: 5 },
  { name: 'brew stops', cover: C.redgreen, places: 19, city: 'new york' },
  { name: 'steep streets', cover: C.lombard, places: 9, city: 'san francisco' },
];

export const SAVED: List[] = [
  { name: 'plant people', cover: C.cosygreen, places: 9, by: 'odile' },
  { name: 'train reads', cover: C.subway, places: 6, city: 'new york', by: 'bramwell' },
  { name: 'queen west', cover: C.kops, places: 22, city: 'toronto', by: 'tamsin' },
  { name: 'slow breakfasts', cover: C.salmon, places: 12, city: 'san francisco', by: 'ines' },
  { name: 'LES', cover: C.fireescape, places: 31, city: 'new york', by: 'marlo' },
  // Emoji because the app's own list names have them.
  { name: '🧊iced only☕️', cover: C.icedcoffee, places: 14, city: 'new york', by: 'shirin' },
  { name: 'co-work sf', cover: C.cowork, places: 16, city: 'san francisco', by: 'anouk' },
  { name: 'kitchens\nwith nerve', cover: C.plating, places: 10, city: 'new york', by: 'colmcille' },
  { name: 'vintage\nwatches', cover: C.denim, places: 8, city: 'new york', by: 'marlolee' },
  { name: 'what\nwe’re drinking', cover: C.orangecocktail, places: 11, city: 'toronto', by: 'petra' },
];

export type Recent = { name: string; kind: string; area: string; city: City; said: string; photo: ImageSource; loved?: boolean };
export const RECENT: Recent[] = [
  { name: 'Slow Tide', kind: 'coffee bar', area: 'brooklyn', city: 'new york', said: 'I finally get the fuss about this place. order the brown butter loaf first.', photo: T.cakecoffee },
  { name: 'Orchard & Ash', kind: 'bistro', area: 'manhattan', city: 'new york', said: 'sat at the bar, ordered one thing, then ordered it again.', photo: T.tower, loved: true },
  { name: 'Fig Street', kind: 'sandwiches', area: 'the mission', city: 'san francisco', said: 'the toastie everyone keeps sending me. they were right to.', photo: T.snacks },
  { name: 'Long Table', kind: 'cafe', area: 'kensington', city: 'toronto', said: 'quiet until ten, window seat by the plug. do not tell anyone.', photo: T.longtable, loved: true },
];

export type Month = { name: string; photos: ImageSource[] };
export type Year = { year: string; months: Month[] };

/** No 2020: nobody went anywhere. */
export const YEARS: Year[] = [
  {
    year: '2025',
    months: [
      { name: 'November', photos: [T.redneon, T.clubdrinks, T.chinatown, T.darkmeal, T.barshelf, T.noodles] },
      { name: 'October', photos: [T.streetlife, T.cream, T.grilled, T.paperlanterns, T.coppercup, T.bistro, T.dessert, T.shinjuku, T.cappuccino] },
    ],
  },
  {
    year: '2024',
    months: [
      { name: 'December', photos: [T.margherita, T.dimsum, T.skewers, T.gourmet, T.bluecup, T.bluecocktail] },
      { name: 'November', photos: [T.bikewall, T.redgreen, T.queenvinyl, T.snacks, T.cosygreen, T.smoke, T.stairs, T.pasta, T.gotham] },
    ],
  },
  {
    year: '2023',
    months: [
      { name: 'December', photos: [T.moonrise, T.stars, T.crescent, T.baybridge, T.himalaya, T.jelly] },
      { name: 'November', photos: [T.brunchers, T.chefrain, T.dinersign, T.alley, T.jordans, T.hkstreet] },
    ],
  },
  {
    year: '2022',
    months: [
      { name: 'August', photos: [T.horses, T.waves, T.shore, T.palm, T.lincoln, T.texting] },
      { name: 'May', photos: [T.fushimi, T.bamboo, T.dotonbori, T.tokyo, T.lanterns, T.ramen] },
    ],
  },
  {
    year: '2021',
    months: [
      { name: 'October', photos: [T.dumbo, T.taxis, T.posters, T.snowbridge, T.lights, T.carnegie] },
      { name: 'July', photos: [T.spritz, T.strawberries, T.flowers, T.gull, T.tracks, T.cactusgirl] },
    ],
  },
  {
    year: '2019',
    months: [
      { name: 'December', photos: [T.winter, T.redcar, T.snowroad, T.holiday, T.streetcar, T.treelights] },
      { name: 'June', photos: [T.arch, T.macarons, T.baseball, T.kops, T.blueRecord, T.longtable] },
    ],
  },
  {
    year: '2018',
    months: [
      { name: 'September', photos: [T.rainstreet, T.bookseller, T.edinburgh, T.hawkers, T.floating, T.disco] },
      { name: 'March', photos: [T.lombard, T.california, T.beach, T.baked, T.thankyou, T.lookout] },
    ],
  },
  {
    year: '2017',
    months: [
      { name: 'July', photos: [T.dinerbreakfast, T.field, T.pfeiffer, T.canyon, T.forest, T.skate] },
      { name: 'April', photos: [T.blossom, T.bookshop, T.sunset, T.cookies, T.dreads, T.pages] },
    ],
  },
];

/** The strip on the profile starts with the latest ones, four at a time. */
const LATEST = [...YEARS[0].months, ...YEARS[1].months].flatMap((m) => m.photos);
export const STRIP = [0, 4, 8, 12, 16].map((i) => LATEST.slice(i, i + 4));
