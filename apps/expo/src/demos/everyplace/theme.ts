/** Colours sampled from the recording, with the veil it was shown under taken back out. */
export const ep = {
  page: '#FFFFFF',
  ink: '#000000',
  body: '#7F7F84',
  button: '#000000',
  back: '#C2C2C6',
  pillOff: '#EAEAEE',
} as const;

export const tint = {
  crimson: '#EF2369',
  magenta: '#D43190',
  rose: '#EC5F8A',
  plum: '#C341AC',
  orange: '#F56C1D',
  amber: '#F4AC10',
  yellow: '#F6DA30',
  lime: '#9CDC37',
  green: '#41E25B',
  teal: '#1ADFB5',
  sky: '#39BFF5',
  blue: '#24AEF5',
  azure: '#4597F6',
  royal: '#3857F3',
  indigo: '#426FF5',
  violet: '#9A33F2',
  iris: '#6A47DE',
  slate: '#7F7FAE',
  steel: '#566A82',
} as const;

export type Tint = keyof typeof tint;

/** Everything is laid out on the recording's 393-point screen and scaled to fit. */
export const BASE_W = 393;

/** How far apart neighbouring pages stand while they slide past each other. */
export const PAGE_GAP = 230;
/** A page is blank for this long after you land on it, then its picture starts. */
export const ENTER_DELAY = 0.42;

const W = 20;
export const TURN = { mass: 1, stiffness: W * W, damping: 2 * W } as const;

export function clamp01(v: number) {
  'worklet';
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function mix(a: number, b: number, t: number) {
  'worklet';
  return a + (b - a) * t;
}

/** 0 → 1 between two moments, eased out. */
export function fade(t: number, from: number, length: number) {
  'worklet';
  const u = clamp01((t - from) / length);
  return 1 - (1 - u) * (1 - u);
}

/**
 * Where a SwiftUI-style spring from 0 to 1 is, `t` seconds after it was let
 * go. Written out as a formula so that a whole scene is a function of time:
 * nothing has to be started, stopped or reset when you page back and forth.
 */
export function spring(t: number, response: number, bounce = 0) {
  'worklet';
  if (t <= 0) return 0;
  const w = (2 * Math.PI) / response;
  const z = 1 - bounce;
  if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const root = Math.sqrt(1 - z * z);
  const wd = w * root;
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z / root) * Math.sin(wd * t));
}
