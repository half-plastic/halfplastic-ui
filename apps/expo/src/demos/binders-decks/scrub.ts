import type { SharedValue } from 'react-native-reanimated';

/** Everything the scrubber, the preview card and the main card agree on. */
export type ScrubState = {
  /** Which card sits under the lens, as a fractional index. */
  pos: SharedValue<number>;
  /** 0 → 1 while a finger is on the scrubber. */
  active: SharedValue<number>;
  /** 0 → 1 while the preview card is out. */
  shown: SharedValue<number>;
  /** 0 → 1 as the preview flies up into the main card's place. */
  fly: SharedValue<number>;
  /** Smoothed scrub speed, in cards per second. Swings the preview. */
  vel: SharedValue<number>;
  /** Index of the card currently in the main slot. */
  current: SharedValue<number>;
};

// The scrubber, in points. A little larger than the reference's (measured at
// 393pt wide), enough to be easier to hold without crowding the screen.
export const BAR_SIDE = 18;
export const BAR_BUTTON = 46;
export const BAR_GAP = 14;
export const PILL_H = 47;
/** The pill swells a little while you hold it. */
export const PILL_ACTIVE_SCALE = 1.06;
export const THUMB_W = 46;
export const THUMB_H = 33;
export const THUMB_RADIUS = 6.5;
/** Centre-to-centre distance of neighbouring thumbnails. */
export const PITCH = 50;
/** At rest the selected thumbnail gets this much extra room on each side. */
export const REST_SPREAD = 12;
export const LENS_W = 69;
export const LENS_H = 54;
export const LENS_RADIUS = 16;
/** The lens is a real magnifier over the strip. */
export const LENS_MAG = 1.5;
/** The touch area reaches this far above and below the lens. */
export const GRAB_PAD = 14;
/** The strip runs a little ahead of the finger, so a thumb's reach covers more cards. */
export const SCRUB_GAIN = 1.15;

export function clamp(v: number, lo: number, hi: number) {
  'worklet';
  return Math.min(hi, Math.max(lo, v));
}
