import { Easing } from 'react-native-reanimated';

/** Kissaten's paper white, read off the recording and the app's own site. */
export const ki = {
  paper: '#FCFCFC',
  sheet: '#F2F2F2',
  /** The sheet's header once something has scrolled under it. */
  frost: 'rgba(252,252,252,0.86)',
  ink: '#151515',
  soft: '#6A6A6A',
  faint: '#787878',
  hair: 'rgba(0,0,0,0.07)',
  /** The squares on the home page. */
  square: 'rgba(0,0,0,0.036)',
} as const;

export const metrics = {
  /** Side of the squares on the home page. */
  square: 22.1,
  /** A brewer's cell in the sheet and on the profile. */
  cell: 241,
  /** Side of the square each brewer's picture sits in. */
  picture: 144,
  /** The two round buttons at the foot of the home page. */
  round: 61,
  nav: 45,
  /** The sheet's header, and the space under it before the first row. */
  header: 70,
  headerGap: 16,
} as const;

/** How the two pages slide side by side. */
export const SLIDE = { duration: 280, easing: Easing.out(Easing.cubic) } as const;
/** The same slide when a finger lets go of it: no overshoot. */
export const LET_GO = { mass: 1, stiffness: 420, damping: 41, overshootClamping: true } as const;
/** The night page giving way to paper. */
export const DAWN = { duration: 350, easing: Easing.inOut(Easing.quad) } as const;
/** Every hint waits this long after whatever brought it on. */
export const HINT_DELAY = 600;
/** And stays this long after you have pressed what it points at. */
export const HINT_LINGER = 60;

/** How far the buttons at the foot sit from the edge, home indicator or not. */
export const footOf = (inset: number) => Math.max(inset, 20) - 3.5;
