import { Easing } from 'react-native-reanimated';

export const colors = {
  cream: '#EDEBE0',
  ink: '#141414',
  blue: '#3E82DB',
  coral: '#E6684C',
  lime: '#CBDC3C',
  slip: '#FDFDFC',
  quoteCard: '#F6F5F3',
  coralTape: '#EF917D',
  limeTape: '#CDDB3E',
  faint: '#8B8A83',
  crease: '#D3D1C6',
};

/** Loaded inside the demo from `assets/granola-crunched/`. */
export const fonts = {
  display: 'CrunchedDisplay',
  serif: 'CrunchedSerif',
  sans: 'CrunchedSans',
};

export const fontFiles = {
  [fonts.display]: require('@/assets/granola-crunched/CrunchCondensed.ttf'),
  [fonts.serif]: require('@/assets/granola-crunched/MontaguSlab.ttf'),
  [fonts.sans]: require('@/assets/granola-crunched/Archivo-Medium.ttf'),
};

/**
 * The recording's phone in points. Sizes are scaled by the width of the real
 * screen against this, places by its height (`useFit` in `fit.ts`).
 */
export const DESIGN = { width: 402, height: 874 };

/**
 * The stack, top sheet first. Every sheet is torn off to show the next, so
 * the strip of colour at the foot of a page is simply the sheet below it.
 */
export const SHEET = { upper: 0, lower: 1, gift: 2, numbers: 3, coral: 4, quote: 5, lime: 6 } as const;
export const SHEETS = 7;
/** Sheets you can stop on. 7 is a blank cover, which is swapped for the first one. */
export const STOPS = [1, 2, 3, 5, 7];
/** Which surfaces are printed with giant letters: they want a light clock and a darker close button. */
export const PRINTED = [false, true, true, false, true, false, true, false];

const deg = Math.PI / 180;
/** How far the fold leans off vertical. The two halves of the cover are pulled straighter across. */
export const LEAN = [9.1, 9.1, 22.5, 22.5, 22.5, 22.5, 22.5].map((d) => d * deg);

/** The fold's travel, fitted to the recording frame by frame. */
export const TEAR = {
  upper: { duration: 600, easing: Easing.bezier(0.69, 0.43, 0.23, 0.64) },
  lower: { duration: 417, easing: Easing.bezier(0.68, 0.45, 0.29, 0.35) },
  sheet: { duration: 533, easing: Easing.bezier(0.63, 0.14, 0.46, 0.74) },
  /** Laid back down: the same move played backwards. */
  back: { duration: 533, easing: Easing.bezier(0.54, 0.26, 0.37, 0.86) },
};
/** How long a sheet of letters is left alone before it comes off by itself. */
export const LETTERS_HOLD = 240;

/** Where the torn strips sit: from this y (cover) or from this far above the bottom (pages), `TEAR_H` tall. */
export const TEAR_COVER = 362;
export const TEAR_FOOT = 58;
export const TEAR_H = 72;
/** The cover's tear where it meets the right edge. */
export const TEAR_RIGHT = 403;

/** Everything on a page settles the same way: fast, then slower and slower. `t` in ms. */
export function settle(t: number, start: number, tau: number) {
  'worklet';
  return t <= start ? 0 : 1 - Math.exp(-(t - start) / tau);
}

export function mix(a: number, b: number, p: number) {
  'worklet';
  return a + (b - a) * p;
}
