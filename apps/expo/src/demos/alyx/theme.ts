export const ax = {
  bg: '#FBFBFD',
  sheet: '#ECEAEF',
  ink: '#2F343B',
  /** Headlines, labels and anything that isn't the point. */
  soft: '#8B8A90',
  faint: '#B4B3BA',
  card: '#FAF9FC',
  chip: '#CFCED3',
  segment: '#CBCAD0',
  violet: '#7E45E6',
  blue: '#1B8FF0',
  pink: '#EC4F9E',
  red: '#F0480F',
} as const;

export type Theme = {
  name: string;
  main: string;
  /** Lit up under a finger. */
  hot: [string, string];
  /** The step pill: the main colour, dusty. */
  pill: string;
  /** Heat-map days that went over the limit. */
  over: string;
  sample: number;
};

export const themes: Theme[] = [
  { name: 'Classic', main: '#625FF3', hot: ['#7E7CFF', '#A29BFF'], pill: '#7276B8', over: '#A65796', sample: 180 },
  { name: 'Cupercinno', main: '#DF6420', hot: ['#F07A33', '#FFA63F'], pill: '#AC7B67', over: '#DF6420', sample: 157 },
  { name: 'Blonde Latté', main: '#EE57A2', hot: ['#FF76B8', '#FFA08F'], pill: '#BC7590', over: '#E0406F', sample: 91 },
  { name: 'Matcha++', main: '#37B871', hot: ['#51D089', '#A5DB5C'], pill: '#6C9F85', over: '#A7924A', sample: 198 },
];

export function smooth(duration: number, bounce = 0) {
  'worklet';
  const w = (2 * Math.PI) / (duration / 1000);
  return { mass: 1, stiffness: w * w, damping: 2 * w * (1 - bounce) } as const;
}

/** The + swelling into the sheet, and the sheet falling back into it. */
export const SWELL = smooth(400, 0.12);
export const SHRINK = smooth(400, 0.08);
export const RESIZE = smooth(420, 0.1);
export const PUSH = smooth(420);
export const MORPH = smooth(440, 0.14);

export function clamp(v: number, lo: number, hi: number) {
  'worklet';
  return Math.min(hi, Math.max(lo, v));
}
export function mix(a: number, b: number, t: number) {
  'worklet';
  return a + (b - a) * t;
}
/** 0 before `from`, 1 after `to`, eased between. */
export function ramp(v: number, from: number, to: number) {
  'worklet';
  const t = clamp((v - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
}

/** What's left after some hours: caffeine halves roughly every five. */
export function remaining(mg: number, hours: number) {
  return mg * Math.pow(0.5, hours / 5);
}

export function trim(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0$/, '');
}
