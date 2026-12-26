import { useWindowDimensions } from 'react-native';
import { cancelAnimation, useDerivedValue, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

import type { Rect } from './layout';
import { HOME, HOME_V, OPEN, OPEN_V } from './theme';

/** The page shrinks by this much for a pull as long as the screen is high. */
const PULL_SHRINK = 0.75;
const SMALLEST = 0.45;

/**
 * A page's trip out of its tile and back. The page is one card whose frame is
 * four numbers, each on its own spring: width and middle, top and height.
 * Everything in it is laid out once at full size and only scaled by the width,
 * so it can be caught, dragged or turned round at any point.
 */
export function useFlight(from: Rect) {
  const { width: W, height: H } = useWindowDimensions();
  const start = { w: from.width, h: from.height, cx: from.x + from.width / 2, y: from.y };
  const w = useSharedValue(start.w);
  const h = useSharedValue(start.h);
  const cx = useSharedValue(start.cx);
  const y = useSharedValue(start.y);
  /** The tile's own face, lying over the page: gone early on the way out, back early on the way home. */
  const face = useSharedValue(1);
  /** 1 in the hand, where the page stays solid however small it is pulled. */
  const solid = useSharedValue(0);
  /** Parked off to the side until its picture has been drawn. */
  const shown = useSharedValue(false);
  /** The page has left the hand for good. */
  const leaving = useSharedValue(false);
  const held = useSharedValue(false);
  const grab = useSharedValue({ w: 1, h: 1, ax: 0, ay: 0, x: 0, y: 0 });

  /** 0 in the tile, 1 filling the screen. */
  const p = useDerivedValue(() => (w.get() - from.width) / (W - from.width));

  const launch = () => {
    'worklet';
    leaving.set(false);
    shown.set(true);
    w.set(withSpring(W, OPEN));
    cx.set(withSpring(W / 2, OPEN));
    y.set(withSpring(0, OPEN_V));
    h.set(withSpring(H, OPEN_V));
    face.set(withDelay(35, withTiming(0, { duration: 95 })));
  };

  const goHome = (vx: number, vy: number, gone: () => void) => {
    'worklet';
    if (leaving.get()) return;
    leaving.set(true);
    held.set(false);
    cx.set(withSpring(from.x + from.width / 2, { ...HOME_V, velocity: vx }));
    y.set(withSpring(from.y, { ...HOME_V, velocity: vy }));
    h.set(withSpring(from.height, HOME_V));
    face.set(withDelay(32, withTiming(1, { duration: 80 })));
    solid.set(withDelay(60, withTiming(0, { duration: 130 })));
    w.set(
      withSpring(from.width, HOME, (done) => {
        if (done) gone();
      }),
    );
  };

  const take = (fingerX: number, fingerY: number) => {
    'worklet';
    for (const v of [w, h, cx, y, face]) cancelAnimation(v);
    leaving.set(false);
    held.set(true);
    face.set(withTiming(0, { duration: 90 }));
    solid.set(withTiming(1, { duration: 90 }));
    grab.set({
      w: w.get(),
      h: h.get(),
      ax: (fingerX - (cx.get() - w.get() / 2)) / w.get(),
      ay: (fingerY - y.get()) / w.get(),
      x: fingerX,
      y: fingerY,
    });
  };

  /** Keeps the spot that was grabbed under the finger, the page getting smaller the further it is pulled. */
  const drag = (fingerX: number, fingerY: number) => {
    'worklet';
    const g = grab.get();
    const pulled = Math.max(0, fingerY - g.y, fingerX - g.x) / H;
    const k = Math.max(SMALLEST, 1 - pulled * PULL_SHRINK);
    const width = g.w * k;
    w.set(width);
    h.set(g.h * k);
    cx.set(fingerX - g.ax * width + width / 2);
    y.set(fingerY - g.ay * width);
  };

  const settle = (vx: number, vy: number) => {
    'worklet';
    held.set(false);
    solid.set(withDelay(260, withTiming(0, { duration: 130 })));
    w.set(withSpring(W, HOME));
    h.set(withSpring(H, HOME_V));
    cx.set(withSpring(W / 2, { ...HOME_V, velocity: vx }));
    y.set(withSpring(0, { ...HOME_V, velocity: vy }));
  };

  return { w, h, cx, y, p, face, solid, shown, leaving, held, launch, goHome, take, drag, settle };
}

export type Flight = ReturnType<typeof useFlight>;
