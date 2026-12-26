/** Colours read off the reference recording. Luma on iOS is dark only. */
export const lm = {
  bg: '#000000',
  text: '#FFFFFF',
  /** The weekday after the slash, host names, times and places. */
  textSecondary: '#9C9CA3',
  textMuted: '#6F6F76',
  line: 'rgba(255,255,255,0.13)',
  going: '#47C97E',
  goingBg: '#0F3A22',
  invited: '#B9C0D6',
  invitedBg: '#2A3046',
  warn: '#F0A04B',
  warnBg: 'rgba(240,160,75,0.16)',
  red: '#FF4D4F',
  /** On the event page, over the poster's colours. */
  onTint: 'rgba(255,255,255,0.62)',
  onTintLine: 'rgba(255,255,255,0.16)',
  onTintFill: 'rgba(255,255,255,0.11)',
} as const;

export const metrics = {
  side: 20,
  /** Height of the bar under the status bar, on both screens. */
  bar: 56,
  button: 44,
  thumb: 80,
  thumbRadius: 10,
  posterRadius: 22,
  /** The corners the page keeps while it is smaller than the screen. */
  pageRadius: 46,
  tabBar: 62,
} as const;

/**
 * A spring described the way SwiftUI describes one: how long it feels and how
 * much it bounces. Reanimated's own `duration` springs run quicker than their
 * number suggests, so the big moves are spelled out as mass/stiffness/damping.
 */
export function smooth(duration: number, bounce = 0) {
  'worklet';
  const w = (2 * Math.PI) / (duration / 1000);
  return { mass: 1, stiffness: w * w, damping: 2 * w * (1 - bounce) } as const;
}

/** The zoom out of a thumbnail, and back into it. */
export const OPEN = smooth(520, 0.06);
export const CLOSE = smooth(430);
/** The registration sheet. */
export const SHEET = smooth(460);

export function clamp(v: number, lo: number, hi: number) {
  'worklet';
  return Math.min(hi, Math.max(lo, v));
}

export type Rect = { x: number; y: number; width: number; height: number };
