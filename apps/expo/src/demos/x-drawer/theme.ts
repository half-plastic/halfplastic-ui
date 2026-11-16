import { StyleSheet } from 'react-native';
import { Easing } from 'react-native-reanimated';

/** Palette and measurements for the X drawer demo — kept local so the folder copies out cleanly. */
export const x = {
  background: '#000000',
  skeleton: '#171717',
  separator: '#202327',
  text: '#E7E9EA',
  textSecondary: '#71767B',
  blue: '#1D9BF0',
  avatarRing: '#2A2A2A',
  avatarDot: '#E7000B',
  /**
   * Dims the feed while it's pushed aside. Solved from the real app's pixels:
   * red 231→115, blue 240→119, black 0→23 all fit a #262626 layer at 60%.
   */
  feedDim: '#262626',
  /**
   * Hairline traced around the feed card while it's aside. Above the dim layer
   * so it keeps its brightness. One device pixel like the reference, but
   * brighter: partway open the feed's header is still near-black, and a
   * fainter hairline there vanishes into the black behind it.
   */
  feedEdge: 'rgba(255,255,255,0.32)',
} as const;

/** Width of the feed's edge line: one device pixel. */
export const FEED_EDGE_WIDTH = StyleSheet.hairlineWidth;

/**
 * The edge line reaches full strength within this fraction of the drawer's
 * travel — almost immediately — and is gone only as the card's corners meet
 * the screen's.
 */
export const FEED_EDGE_FADE = 0.06;

/** Fraction of the screen the drawer takes; the feed keeps the rest. */
export const DRAWER_RATIO = 0.856;

/** Max opacity of the dimming layer over the feed when fully open. */
export const FEED_DIM_OPACITY = 0.6;

/**
 * The menu barely moves — it mostly fades up in place. Measured ~3pt of
 * travel by 35% open in the reference, so a few points total.
 */
export const DRAWER_SHIFT = 10;

/**
 * Tap to open/close: a pure exponential ease-out. The reference covers 50% in
 * ~65ms, 92% by 200ms and lands at ~350ms — fastest at the start, no
 * ramp-up. expo-out over 550ms traces the same curve (τ ≈ 80ms).
 */
export const DRAWER_TIMING = { duration: 550, easing: Easing.out(Easing.exp) } as const;

/**
 * Release after a drag: critically damped (damping = 2√stiffness) so it
 * carries the finger's velocity and never overshoots past the edge.
 */
export const DRAWER_SPRING = {
  mass: 1,
  stiffness: 260,
  damping: 2 * Math.sqrt(260),
  overshootClamping: true,
} as const;
