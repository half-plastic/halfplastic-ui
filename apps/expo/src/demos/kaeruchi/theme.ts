/**
 * Everything is laid out in the original's own units: a screen 402 wide, on
 * which one LCD pixel is 3 units. `useLayout` scales that to the phone.
 */

/** The LCD, in pixels of its own. */
export const COLS = 100;
export const ROWS = 156;
/** One LCD pixel, in layout units. */
export const DOT = 3;
export const LCD_W = COLS * DOT;
export const LCD_H = ROWS * DOT;

/** The height the case was measured at. Taller and shorter phones move the parts, not their sizes. */
export const BASE_H = 871.5;

export const BUTTON_R = 32;
/** The round hole each one sits in. */
export const WELL_R = 40;
/** Centres, from the middle of the screen and up from its bottom edge. */
export const BUTTONS = [
  { x: -139.9, up: 119.5 },
  { x: 0, up: 78.5 },
  { x: 139.9, up: 119.5 },
] as const;

/** The LCD redraws at this rate, as the original's does. */
export const TICK = 1 / 30;

/** One full sway of the light across the case, in seconds. */
export const SWAY = 8.86;
/** Where in that sway the demo opens. */
export const SWAY_AT = 1.47;
