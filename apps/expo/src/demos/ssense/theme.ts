import { Easing } from 'react-native-reanimated';

export const ss = {
  page: '#FFFFFF',
  ink: '#000000',
  inkSoft: '#1C1C1C',
  was: '#9A9A9A',
  line: '#F1F0F4',
  onBar: '#D9D9D9',
  barPressed: '#3A3A3A',
} as const;

export const fontSources = {
  'Ssense-400': require('@/assets/ssense/host-grotesk-400.ttf'),
  'Ssense-500': require('@/assets/ssense/host-grotesk-500.ttf'),
};

export const font = { regular: 'Ssense-400', medium: 'Ssense-500' } as const;

/** Laid out on the recording's 393-point screen; everything is stark and small. */
export const metrics = {
  side: 9.5,
  gap: 8,
  /** Under the status bar: BACK and BAG, then the departments, then the filter's name. */
  navRow: 38,
  deptRow: 42,
  nameRow: 40,
  saleRow: 42,
  /** A product's picture against its column's width. */
  photoRatio: 1.44,
  caption: 54,
  tabBar: 45,
  bar: { width: 264, height: 35 },
  option: 34,
} as const;

export const HEADER = metrics.navRow + metrics.deptRow + metrics.nameRow;

export const SHEET_IN = { duration: 260, easing: Easing.out(Easing.cubic) };
export const SHEET_OUT = { duration: 170, easing: Easing.out(Easing.cubic) };
/** The page's white veil lags the sheet on the way in, and outlasts it on the way out. */
export const VEIL_IN = { duration: 260, easing: Easing.linear };
export const VEIL_OUT = { duration: 320, easing: Easing.linear };
export const VEIL = 0.52;

/** How long "LOADING ITEMS" is up, and how the grid comes back after it. */
export const LOADING_MS = 680;
export const GRID_IN = { duration: 210, easing: Easing.linear };
