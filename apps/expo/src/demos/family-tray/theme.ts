/** Colours read off the reference recording, with its grey veil taken back out. */
export const ft = {
  page: '#FFFFFF',
  ink: '#0C0B0E',
  inkSoft: '#9C9AA1',
  inkFaint: '#B9B7BE',
  line: '#EFEEF2',
  /** The one dark shape: button, tray and screen. */
  shape: '#000000',
  row: '#131215',
  rowPressed: '#1E1D21',
  field: '#171619',
  text: '#FFFFFF',
  textSoft: '#8D8B92',
  textFaint: '#5A585F',
  send: '#0A84FF',
  swap: '#6A6873',
  receive: '#34C759',
  avatar: '#F2295B',
} as const;

export const fontSources = {
  'FamilyTray-400': require('@/assets/family-tray/figtree-400.ttf'),
  'FamilyTray-500': require('@/assets/family-tray/figtree-500.ttf'),
  'FamilyTray-600': require('@/assets/family-tray/figtree-600.ttf'),
  'FamilyTray-700': require('@/assets/family-tray/figtree-700.ttf'),
};

export const font = {
  regular: 'FamilyTray-400',
  medium: 'FamilyTray-500',
  semibold: 'FamilyTray-600',
  bold: 'FamilyTray-700',
} as const;

export const BUTTON = 52;
export const TRAY_ROW = 97;
export const TRAY_GAP = 5;
export const TRAY_PAD = 6;
export const TRAY_H = TRAY_ROW * 3 + TRAY_GAP * 2 + TRAY_PAD * 2;

/**
 * The spring behind all four moves (out of the button, up to the screen, and
 * both ways back). Critically damped and quick: it covers most of the way in
 * a tenth of a second and spends the rest settling, which is what the
 * recording's frames measure to.
 */
const W = 25;
export const MORPH = { mass: 1, stiffness: W * W, damping: 2 * W } as const;

export function mix(a: number, b: number, t: number) {
  'worklet';
  return a + (b - a) * t;
}

export function clamp01(v: number) {
  'worklet';
  return Math.min(1, Math.max(0, v));
}

/** Past the end of a drag the shape still gives a little, then stops. */
export function rubber(over: number, give: number) {
  'worklet';
  return give * (1 - 1 / (over / give + 1));
}
