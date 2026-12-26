/** Colours read off the reference recording: brown and olive bands beside a black rail. */
export const tp = {
  rail: '#000000',
  brown: '#6E624C',
  olive: '#675E49',
  /** A row under a finger. */
  pressed: '#564F3C',
  /** Buttons and chips, a step lighter than the page. */
  raised: '#786D55',
  text: '#F1EEE6',
  textSoft: 'rgba(241,238,230,0.72)',
  month: '#7F775F',
  pill: '#F4F3F1',
  pillText: '#111111',
  blue: '#1893E4',
  orange: '#E56832',
  purple: '#C166D4',
  green: '#1F7A4A',
  amber: '#E8890C',
} as const;

export const metrics = {
  rail: 68,
  row: 117,
  /** One hour on the day page. */
  hour: 82.5,
  button: 52,
} as const;

/** Loaded by the demo itself. */
export const TITLE_FONT = 'Outfit_600SemiBold';

/**
 * A spring described the way SwiftUI describes one: how long it feels and how
 * much it bounces.
 */
export function smooth(duration: number, bounce = 0) {
  'worklet';
  const w = (2 * Math.PI) / (duration / 1000);
  return { mass: 1, stiffness: w * w, damping: 2 * w * (1 - bounce) } as const;
}

/** Into a day, and out of it again. Neither bounces: it reads as a camera move. */
export const OPEN = smooth(390);
export const CLOSE = smooth(360);

export function clamp(v: number, lo: number, hi: number) {
  'worklet';
  return Math.min(hi, Math.max(lo, v));
}

/** The two band colours alternate by day, and a day's page keeps its band's colour. */
export function band(index: number) {
  return index % 2 === 0 ? tp.olive : tp.brown;
}
