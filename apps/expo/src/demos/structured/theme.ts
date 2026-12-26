import { interpolateColor } from 'react-native-reanimated';

/** Colours read off the recording. */
export const st = {
  page: '#F0EFF4',
  sheet: '#FFFFFF',
  text: '#000000',
  /** Weekdays, "Suggestions", the right side of a row. */
  label: '#7D7C81',
  /** Times and the gaps between tasks. */
  soft: '#8C8C8C',
  faint: '#BDBDBF',
  hair: '#E3E3E6',
  /** What hasn't happened yet: circles, lines, the Add Task pill. */
  idle: '#E8E8E8',
  grabber: '#DCDCDC',
  accent: '#F2948E',
  button: '#F5938E',
  blue: '#5679A0',
  dot: '#C6C5CA',
} as const;

/** The seven a task can have, in the panel's order. */
export const PALETTE = [
  { name: 'Coral', value: '#F2948E' },
  { name: 'Orange', value: '#FF9369' },
  { name: 'Amber', value: '#E79E00' },
  { name: 'Green', value: '#87B561' },
  { name: 'Blue', value: '#5679A0' },
  { name: 'Forest', value: '#1F7959' },
  { name: 'Plum', value: '#8D3D5C' },
] as const;

/** The new-task header is the task's colour, a shade darker; its close button is the same colour, lit. */
export function shade(color: string) {
  'worklet';
  return interpolateColor(0.172, [0, 1], [color, '#000000'], 'RGB', { gamma: 1 });
}
export function lit(color: string) {
  'worklet';
  return interpolateColor(0.36, [0, 1], [color, '#FFFFFF'], 'RGB', { gamma: 1 });
}

/** Day to week and back: SwiftUI's spring(response 0.5, damping 0.85), fitted to the recording to a third of a point. */
export const SETTLE = { mass: 1, stiffness: 158, damping: 21.4 } as const;
/** A week sliding in. No overshoot, like the system's paging. */
export const PAGE = { mass: 1, stiffness: 220, damping: 29.7 } as const;
/** The card of another day pushing this one out. */
export const PUSH = { mass: 1, stiffness: 190, damping: 25 } as const;
/** The + turning into the new-task sheet, and back. */
export const SWELL = { mass: 1, stiffness: 190, damping: 26 } as const;
export const SHRINK = { mass: 1, stiffness: 260, damping: 27 } as const;
/** Small things changing place inside the sheets. */
export const MOVE = { mass: 1, stiffness: 240, damping: 27 } as const;

/**
 * Where things are, in points. Heights count from the top safe area, or up from
 * the bottom edge of the screen where it says so.
 */
export const at = {
  /** Room left and right of the seven columns. */
  side: 21.3,
  title: 30,
  weekdays: 63,
  numbers: 89.8,
  dots: 121.4,
  /** Below this line the week shows; above it, it runs under the header. */
  edge: 112,
  /** Top of the first circle of the week, unscrolled. */
  week: 120.2,
  /** Top of the day sheet. */
  sheet: 138.7,
  /** The card of the week view: its bottom from the screen's, its height, its inset. */
  cardBottom: 90,
  cardHeight: 116.2,
  cardInset: 20,
  /** The tab bar: from the bottom, its height and side. */
  tabs: 20.5,
  tabsHeight: 62,
  tabsSide: 20.7,
} as const;

/** The day's timeline: the middle of its line, its text, its ticks (from the right). */
export const row = { line: 78, circle: 56, text: 118.6, tick: 39.3, first: 40.2, gap: 75.7, freeGap: 116.6 } as const;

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

/** A colour part of the way from one to another, for things drawn once. */
export function blend(from: string, to: string, t: number) {
  const a = parseInt(from.slice(1), 16);
  const b = parseInt(to.slice(1), 16);
  const part = (shift: number) => Math.round(((a >> shift) & 255) + (((b >> shift) & 255) - ((a >> shift) & 255)) * t);
  return `#${((1 << 24) | (part(16) << 16) | (part(8) << 8) | part(0)).toString(16).slice(1)}`;
}
