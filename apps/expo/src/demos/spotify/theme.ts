import { Easing } from 'react-native-reanimated';

/** Rethink Sans is the closest free face to Spotify's own, which isn't for sale. */
export const fontFiles = {
  'Rethink-400': require('@/assets/spotify/rethink-sans-400.ttf'),
  'Rethink-500': require('@/assets/spotify/rethink-sans-500.ttf'),
  'Rethink-600': require('@/assets/spotify/rethink-sans-600.ttf'),
  'Rethink-700': require('@/assets/spotify/rethink-sans-700.ttf'),
  'Rethink-800': require('@/assets/spotify/rethink-sans-800.ttf'),
};
export const type = {
  regular: 'Rethink-400',
  medium: 'Rethink-500',
  semibold: 'Rethink-600',
  bold: 'Rethink-700',
  heavy: 'Rethink-800',
} as const;

export const colors = {
  white: '#FFFFFF',
  green: '#1ED760',
  sheet: '#232323',
  sheetClear: 'rgba(35,35,35,0)',
  field: '#424242',
  soft: '#A7A7A7',
  handle: '#636363',
  lyrics: '#CF4F19',
  /** The player's background, taken from the cover, top to bottom. */
  wash: ['#BBB3A6', '#7E7A6E', '#524F48'],
} as const;

/**
 * Every move of the sheet, critically damped. Read off the recording frame by
 * frame: coming up, settling after a flick and leaving are all this one curve.
 */
export const SPRING = { mass: 1, stiffness: 306, damping: 35 } as const;
/** The sheet comes up as a blank panel, and its contents show once it is nearly there. */
export const INK = { delay: 60, config: { duration: 280, easing: Easing.bezier(0.4, 0.1, 0.8, 0.9) } };

/** Distances inside the sheet, from the top of what it shows when it only peeks. */
export const SHEET = {
  radius: 16,
  margin: 16,
  /** The row with Cancel and Done, which comes in on top. */
  head: 48,
  /** Where the list goes under "Saved in". */
  list: 58,
  liked: 83,
  cover: 48,
  search: 148,
  searchHeight: 36,
  /** The first row when there is no search field, and from one row to the next. */
  rows: 164,
  row: 64,
  peek: 277,
} as const;

/** 0 to 1 while `v` goes from `a` to `b`. */
export function ramp(v: number, a: number, b: number) {
  'worklet';
  return Math.min(1, Math.max(0, (v - a) / (b - a)));
}

/** How far each part has come, by how far up the sheet has been pulled (0 peeking, 1 full). All measured. */
export function headAt(p: number) {
  'worklet';
  return ramp(p, 0.115, 0.205);
}
export function searchAt(p: number) {
  'worklet';
  return ramp(p, 0.05, 0.82);
}
export function doneAt(p: number) {
  'worklet';
  return ramp(p, 0.28, 0.96);
}
