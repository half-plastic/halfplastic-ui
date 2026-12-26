/**
 * A spring described the way SwiftUI describes one: how long it feels, and
 * how much it bounces. The original app is paced by these (a soft start, no
 * snap, a settled tail), and Reanimated's own `duration` springs run a good
 * deal quicker than their number suggests, so the gallery spells its springs
 * out as mass, stiffness and damping instead.
 *
 * `smooth(500)` is SwiftUI's `.smooth`: critically damped, about half a second.
 */
export function smooth(duration: number, bounce = 0) {
  'worklet';
  const w = (2 * Math.PI) / (duration / 1000);
  return { mass: 1, stiffness: w * w, damping: 2 * w * (1 - bounce) } as const;
}

/** The one pace the gallery's big moves share, so they read as one app. */
export const OPEN = smooth(520);
export const CLOSE = smooth(440);
