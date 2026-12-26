import { Easing } from 'react-native-reanimated';

/** Colours read off the two recordings. */
export const sh = {
  page: '#FCFCFC',
  feed: '#F7F7F8',
  tile: '#F5F5F5',
  text: '#1C1C1C',
  body: '#444444',
  soft: '#6F6F6F',
  faint: '#9B9B9B',
  line: '#EEEEEE',
  chip: '#F0F3F6',
  heart: 'rgba(0,0,0,0.33)',
  pill: 'rgba(0,0,0,0.2)',
  star: '#E2C03A',
  purple: '#5433EB',
  cart: '#4524DB',
  black: '#1A1A1A',
  stone: '#C9C5BC',
} as const;

/** Schibsted Grotesk is the nearest free face to the app's GT Standard; the other two only set the store's name. */
export const fontSources = {
  'Shop-400': require('@/assets/shop/schibsted-grotesk-400.ttf'),
  'Shop-500': require('@/assets/shop/schibsted-grotesk-500.ttf'),
  'Shop-600': require('@/assets/shop/schibsted-grotesk-600.ttf'),
  'Shop-Sign': require('@/assets/shop/josefin-sans-600.ttf'),
  'Shop-Serif': require('@/assets/shop/old-standard-tt-400.ttf'),
};

export const metrics = {
  gutter: 16,
  /** Between two tiles, and between a page's pictures. */
  gap: 8,
  tileRadius: 22,
  /** From the safe area down to the store's card, and from there to its first tile. */
  cardTop: 55,
  tilesTop: 68.5,
  /** Below the last tile, with "Shop all" in it. */
  cardFoot: 66,
  /** From the safe area down to a page's picture. */
  pictureTop: 59,
  bar: 54.5,
  barW: 203.5,
  /** The purple button is a touch bigger than the rest. */
  cart: 56.5,
  between: 11.8,
} as const;

/**
 * Tile to page and back, fitted to the recordings frame by frame. All of them
 * are critically damped; up and down runs a little behind the width on the way
 * out, and everything runs a little behind it on the way home.
 */
export const OPEN = { mass: 1, stiffness: 269, damping: 32.8 } as const;
export const OPEN_V = { mass: 1, stiffness: 231, damping: 30.4 } as const;
export const HOME = { mass: 1, stiffness: 361, damping: 38 } as const;
export const HOME_V = { mass: 1, stiffness: 306, damping: 35 } as const;
/** The purple button coming out of the bar. */
export const BUD = { mass: 1, stiffness: 740, damping: 54 } as const;

/** Add to cart, in milliseconds from the tap. The card rises, waits, flies, and the cart swells once it is in. */
export const TOSS = {
  rise: 14,
  fade: 170,
  fly: 328,
  flight: 330,
  /** The picture on the page is back this long after the card has left. */
  refill: 70,
  bump: 902,
  /** The system takes a moment before the sheet starts to rise. */
  sheet: 1190,
} as const;
export const RISE = { mass: 1, stiffness: 289, damping: 34 } as const;
export const FLY = Easing.bezier(0.3, 0.1, 0.3, 0.9);

/** Free shipping starts here. */
export const FREE_FROM = 75;

export const money = (n: number) => `$${n.toFixed(2)}`;
