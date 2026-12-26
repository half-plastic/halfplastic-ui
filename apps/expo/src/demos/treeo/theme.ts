import { Platform } from 'react-native';

/** Treeo's near-black look, read off the recording. */
export const tr = {
  bg: '#0F0F0F',
  white: '#FFFFFF',
  /** The big rounded headings over the lists. */
  heading: '#99999F',
  dim: '#5B5B5D',
  blue: '#0F70F8',
} as const;

export const rounded = Platform.select({ ios: 'ui-rounded', default: 'sans-serif' });

/** All in points on a 402 pt wide phone; heights count from the safe area. */
export const layout = {
  gutter: 16,
  gap: 10,
  /** From the safe area down to the first panel, on the page and on a profile. */
  top: 136,
  panel: 134,
  card: 153.5,
  header: 88,
} as const;

/**
 * The launch, in seconds from the black screen. Header, panels and their
 * emoji cut in together; the panels then fill, and the playlists come up.
 */
export const LAUNCH = { head: 0.42, content: 0.93, list: 1.09, end: 3.6 } as const;

/** How long a page of players, or a pair of reactions, stays. */
export const HOLD = 3850;

/** Time in, 0 to 1 out: a spring as a plain function of time, so a whole entrance can hang off one clock. */
export function spring(t: number, speed: number, damping: number) {
  'worklet';
  if (t <= 0) return 0;
  if (damping >= 1) return 1 - (1 + speed * t) * Math.exp(-speed * t);
  const w = speed * Math.sqrt(1 - damping * damping);
  return 1 - Math.exp(-damping * speed * t) * (Math.cos(w * t) + ((damping * speed) / w) * Math.sin(w * t));
}

/** 0 before `from`, 1 after `to`, a straight line between. */
export function ramp(t: number, from: number, to: number) {
  'worklet';
  return Math.min(1, Math.max(0, (t - from) / (to - from)));
}
