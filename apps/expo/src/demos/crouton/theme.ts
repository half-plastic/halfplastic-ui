import { Platform } from 'react-native';

/** Crouton's dark theme, read off the recording. */
export const cr = {
  bg: '#000000',
  card: '#1B1A1D',
  cardLine: '#242327',
  line: '#242327',
  text: '#FFFFFF',
  dim: '#666666',
  blue: '#0091FF',
  blueDim: '#012742',
  green: '#00C57A',
  basket: '#462E06',
  basketInk: '#FFA913',
  share: '#1E2044',
  shareInk: '#6371FF',
  /** Oven temperatures and times inside a step. */
  heat: '#FF6246',
  time: '#FFA91F',
  field: '#262629',
  pill: '#272629',
  pillInk: '#98979F',
} as const;

/** Everything but the tab bar and the segments is set in SF Rounded. */
export const rounded = Platform.select({ ios: 'ui-rounded', default: 'sans-serif' });

export const metrics = {
  gutter: 16,
  /** Side of the glass buttons along the top. */
  nav: 44,
  hero: 180,
  tabBar: 62,
  tabInset: 21,
} as const;

/** How a full-screen cover rises and falls: critically damped, half gone every 50 ms. */
export const COVER = { mass: 1, stiffness: 361, damping: 38 } as const;
/** The scale panel pushing the ingredients down. */
export const PANEL = { mass: 1, stiffness: 400, damping: 40 } as const;
