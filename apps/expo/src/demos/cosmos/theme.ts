import type { WithSpringConfig } from 'react-native-reanimated';

/** Colours read off the reference recording. */
export const co = {
  bg: '#FCFCFC',
  text: '#1B1B1B',
  soft: '#6E6E6E',
  faint: '#9A9A9A',
  black: '#181818',
  round: '#F3F0EF',
  dot: '#DEDEDE',
  dotOn: '#8E8E8E',
  hold: '#EFEDEA',
} as const;

/** Golos Text is the nearest free face to the app's own Cosmos Oracle; the rest set the brands' names. */
export const fontSources = {
  'Cosmos-400': require('@/assets/cosmos/golos-400.ttf'),
  'Cosmos-500': require('@/assets/cosmos/golos-500.ttf'),
  'Cosmos-600': require('@/assets/cosmos/golos-600.ttf'),
  'Cosmos-Serif': require('@/assets/cosmos/playfair-430.ttf'),
  'Cosmos-Condensed': require('@/assets/cosmos/bebas-400.ttf'),
  'Cosmos-Thin': require('@/assets/cosmos/jost-200.ttf'),
  'Cosmos-Heavy': require('@/assets/cosmos/jost-800.ttf'),
};

export const font = {
  regular: 'Cosmos-400',
  medium: 'Cosmos-500',
  semibold: 'Cosmos-600',
} as const;

/** The shop's margin, and the gap between tiles in its rows and in a page's grid. */
export const GAP = 12;
/** The open picture's margin. */
export const MARGIN = 16;
export const RADIUS = 4;

/** Everything below is measured from the bottom of the status bar. */
export const TABS_H = 50;
export const HEADER_H = 63.5;
export const PICTURE_TOP = 109;

/** From the bottom of the picture to the grid. */
export const WORDS_H = 175;

/** A tile growing into its page: a fifth of a second, landing with barely a nudge. */
export const OPEN: WithSpringConfig = { mass: 1, stiffness: 520, damping: 40 };
/** The page sliding off to the right. */
export const BACK: WithSpringConfig = { mass: 1, stiffness: 600, damping: 49, overshootClamping: true };
/** The picture going home after you pull it down. */
export const HOME: WithSpringConfig = { mass: 1, stiffness: 300, damping: 30 };
/** The buttons folding into one, and out again. */
export const FOLD: WithSpringConfig = { mass: 1, stiffness: 560, damping: 42 };
