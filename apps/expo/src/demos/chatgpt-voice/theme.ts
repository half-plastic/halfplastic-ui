export const gv = {
  bg: '#FFFFFF',
  text: '#0D0D0D',
  secondary: '#8F8F8F',
  placeholder: '#77757A',
  /** Bubbles, the field and the round buttons share one grey. */
  fill: '#F2F0F4',
  icon: '#3C3C3C',
  line: 'rgba(0,0,0,0.05)',
  black: '#000000',
  caret: '#2F80ED',
} as const;

export const metrics = {
  side: 20,
  header: 43,
  /** The composer row, its gap over the keyboard, and over the home indicator. */
  field: 48,
  button: 45,
  overKeyboard: 12,
  overHome: 10,
} as const;

/** The orb's diameter filling the screen, and sitting on the composer. */
export const BIG = 180;
export const SMALL = 83;
/** From the middle of the small orb down to the top of the composer. */
export const PERCH = 68;

// Two springs, not one: the orb gets where it is going without a wobble but
// its size runs a good fifth past the mark, up and down, before it settles.
export const TRAVEL = { mass: 1, stiffness: 620, damping: 43 } as const;
export const SWELL = { mass: 1, stiffness: 720, damping: 23 } as const;
/** Thrown: it rounds off at once and is on its way. */
export const SNAP = { mass: 1, stiffness: 1500, damping: 76 } as const;
/** Letting go: jelly. */
export const RELEASE = { mass: 1, stiffness: 340, damping: 16 } as const;
/** The tail that lags behind the finger; the gap between the two is the stretch. */
export const TRAIL = { mass: 1, stiffness: 150, damping: 21 } as const;
export const GRIP = { mass: 1, stiffness: 420, damping: 22 } as const;

export function clamp(v: number, lo: number, hi: number) {
  'worklet';
  return Math.min(hi, Math.max(lo, v));
}

export function mix(a: number, b: number, t: number) {
  'worklet';
  return a + (b - a) * t;
}
