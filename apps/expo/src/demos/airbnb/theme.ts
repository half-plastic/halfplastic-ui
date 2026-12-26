/** Colours read off the recording. */
export const ab = {
  page: '#FFFFFF',
  /** What the home fades towards behind the search. */
  veil: '#F8F6FA',
  text: '#222222',
  soft: '#6A6A6A',
  faint: '#B0B0B0',
  line: '#DDDDDD',
  hair: '#EBEBEB',
  tile: '#F4F2F5',
  dark: '#222222',
  pink: '#E31C5F',
  /** The Search button, left to right. */
  search: ['#FF385C', '#E61E4D', '#DE1B5F'],
} as const;

/** Albert Sans, the free typeface whose widths come closest to Airbnb's Cereal. */
export const fontFiles = {
  'Airbnb-400': require('@/assets/airbnb/albert-sans-400.ttf'),
  'Airbnb-500': require('@/assets/airbnb/albert-sans-500.ttf'),
  'Airbnb-600': require('@/assets/airbnb/albert-sans-600.ttf'),
  'Airbnb-700': require('@/assets/airbnb/albert-sans-700.ttf'),
};
export const font = { regular: 'Airbnb-400', medium: 'Airbnb-500', semibold: 'Airbnb-600', bold: 'Airbnb-700' } as const;

/** Pill to card. It goes past by a point or two and comes back. */
export const OPEN = { mass: 1, stiffness: 380, damping: 31 } as const;
/** Card to pill: slower, and it stops dead. */
export const CLOSE = { mass: 1, stiffness: 270, damping: 33 } as const;
/** Card to full screen and back, in step with the keyboard. */
export const GROW = { mass: 1, stiffness: 342, damping: 37 } as const;
/** The three cards trading heights. */
export const TRADE = { mass: 1, stiffness: 300, damping: 32 } as const;

/** Where things are, in points. Heights count from the top safe area. */
export const at = {
  margin: 24,
  pill: -1,
  pillHeight: 56,
  /** What the round filter button takes on the right of the pill. */
  pillRight: 75,
  tabs: 6,
  card: 51,
  cardInset: 12,
  cardPad: 24,
  whereHeight: 334,
  row: 60,
  rowInset: 16,
  gap: 16,
  tile: 123,
  field: 76,
  fieldHeight: 56,
  /** The same field once the card fills the screen. */
  fullField: 24,
  /** Above the bottom safe area. */
  footer: 80,
  tabBar: 58,
  /** Bottom of the pinned header, and where the list begins under it. */
  header: 125,
  list: 149,
} as const;

export function clamp(v: number, lo: number, hi: number) {
  'worklet';
  return Math.min(hi, Math.max(lo, v));
}
export function mix(t: number, a: number, b: number) {
  'worklet';
  return a + (b - a) * t;
}
/** 0 before `a`, 1 after `b`, straight in between. */
export function ramp(t: number, a: number, b: number) {
  'worklet';
  return Math.min(1, Math.max(0, (t - a) / (b - a)));
}
/** The pull a scroll view gives past its end. */
export function rubber(over: number, size: number) {
  'worklet';
  return (1 - 1 / ((Math.abs(over) * 0.55) / size + 1)) * size * Math.sign(over);
}
