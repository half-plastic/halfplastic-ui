import type { WithSpringConfig } from 'react-native-reanimated';

/** Colours read off the reference recording. */
export const pn = {
  bg: '#000000',
  text: '#FFFFFF',
  soft: '#91918C',
  red: '#E60023',
  /** The floating buttons at the bottom, and the quiet buttons on a pin's page. */
  bar: '#2D2D29',
  button: '#40403A',
  skeletonHigh: '#3A3A35',
  skeletonLow: '#1D1D1B',
  badge: 'rgba(21,21,19,0.72)',
  popular: '#D3D3D3',
  line: '#33332E',
} as const;

export const fontSources = {
  'Pinterest-400': require('@/assets/pinterest/figtree-400.ttf'),
  'Pinterest-500': require('@/assets/pinterest/figtree-500.ttf'),
  'Pinterest-600': require('@/assets/pinterest/figtree-600.ttf'),
  'Pinterest-700': require('@/assets/pinterest/figtree-700.ttf'),
};

export const font = {
  regular: 'Pinterest-400',
  medium: 'Pinterest-500',
  semibold: 'Pinterest-600',
  bold: 'Pinterest-700',
} as const;

/** The grid's outer margin and the gap between its two columns. */
export const MARGIN = 4;
export const RADIUS = 17;

/** The tab strip, and the wordmark row that folds away above it. */
export const STRIP_H = 48;
export const ROW_H = 55;
/** A board's cover, below the safe area. */
export const COVER_H = 208;

/** A pin growing into its page. Quick, with almost no overshoot. */
export const OPEN: WithSpringConfig = { mass: 1, stiffness: 784, damping: 50.4 };
/** The page flying home: slower, and it goes a few points past the pin before it settles. */
export const HOME: WithSpringConfig = { mass: 1, stiffness: 231, damping: 23.7 };
