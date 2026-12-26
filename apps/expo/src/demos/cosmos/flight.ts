import { useWindowDimensions } from 'react-native';
import { cancelAnimation, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import type { Rect } from './layout';
import { useStage } from './stage';
import { BACK, FOLD, HOME, MARGIN, OPEN, PICTURE_TOP } from './theme';

/** The layer behind an open page waits this far to the left, as iOS keeps it. */
const PARALLAX = 0.3;
const DIM = 0.1;
/** The picture shrinks by this much for every screen height you pull it. */
const PULL_SHRINK = 0.6;
/** From here on it looks open; the spring takes a while longer over the last point. */
const LANDED = 0.97;

type Callbacks = { onLanded: () => void; onLeaving: () => void; onGone: () => void };

/**
 * One page's trip. It arrives by its picture growing out of a tile: `x`, `y`
 * and `w` place the picture, `p` is how far along it is, and everything on the
 * page hangs off its edges. It leaves either whole, sliding off to the right,
 * or the way it came, when you pull the picture down.
 */
export function useFlight(below: SharedValue<boolean> | null, { onLanded, onLeaving, onGone }: Callbacks) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { bar, up } = useStage();
  const restX = MARGIN;
  const restY = insets.top + PICTURE_TOP;
  const restW = W - MARGIN * 2;

  const x = useSharedValue(restX);
  const y = useSharedValue(restY);
  const w = useSharedValue(restW);
  const p = useSharedValue(0);
  /** The picture is off its page: on its way in, held, or on its way home. */
  const flying = useSharedValue(false);
  /** In the hand, or on its way from there, when the page must not scroll under it. */
  const held = useSharedValue(false);
  /** Out of sight until the picture has been drawn. */
  const shown = useSharedValue(false);
  const slide = useSharedValue(0);
  const sliding = useSharedValue(false);
  const tile = useSharedValue<Rect>({ x: 0, y: 0, width: 1, height: 1 });
  /** The tile whose picture is in the air, so its own place is empty. */
  const hidden = useSharedValue('');
  const id = useSharedValue('');
  const grab = useSharedValue({ y: 0, w: 1, p: 1, ax: 0, ay: 0 });

  const land = (done?: boolean) => {
    'worklet';
    if (!done) return;
    flying.set(false);
    held.set(false);
    hidden.set('');
    scheduleOnRN(onLanded);
  };

  const launch = (from: Rect, itemId: string) => {
    'worklet';
    tile.set(from);
    id.set(itemId);
    hidden.set(itemId);
    x.set(from.x);
    y.set(from.y);
    w.set(from.width);
    p.set(0);
    slide.set(0);
    sliding.set(false);
    held.set(false);
    flying.set(true);
    shown.set(true);
    x.set(withSpring(restX, OPEN));
    y.set(withSpring(restY, OPEN));
    w.set(withSpring(restW, OPEN));
    bar.set(withSpring(1, OPEN));
    up.set(withSpring(0, FOLD));
    p.set(withSpring(1, OPEN, land));
  };

  /** Hands the bar back to whatever is underneath. */
  const leave = () => {
    'worklet';
    bar.set(withSpring(below ? 1 : 0, FOLD));
    up.set(withSpring(below?.get() ? 1 : 0, FOLD));
    scheduleOnRN(onLeaving);
  };
  const gone = (done?: boolean) => {
    'worklet';
    if (!done) return;
    shown.set(false);
    sliding.set(false);
    flying.set(false);
    hidden.set('');
    scheduleOnRN(onGone);
  };

  const goHome = (vx: number, vy: number) => {
    'worklet';
    const t = tile.get();
    flying.set(true);
    hidden.set(id.get());
    leave();
    x.set(withSpring(t.x, { ...HOME, velocity: vx }));
    y.set(withSpring(t.y, { ...HOME, velocity: vy }));
    w.set(withSpring(t.width, HOME, gone));
    p.set(withSpring(0, { ...HOME, overshootClamping: true }));
  };

  const slideTo = (to: number, velocity: number) => {
    'worklet';
    slide.set(
      withSpring(to, { ...BACK, velocity }, (done) => {
        if (!done) return;
        if (to > 0) gone(true);
        else sliding.set(false);
      }),
    );
  };

  const back = (velocity: number, atTop: boolean) => {
    'worklet';
    // Caught while still opening: turn round instead.
    if (p.get() < LANDED && atTop) {
      goHome(0, 0);
      return;
    }
    hidden.set('');
    sliding.set(true);
    leave();
    slideTo(W, velocity);
  };

  const dragSlide = (dx: number) => {
    'worklet';
    if (p.get() < LANDED) return;
    sliding.set(true);
    slide.set(Math.max(0, dx));
  };
  const dropSlide = (dx: number, vx: number) => {
    'worklet';
    if (!sliding.get()) return;
    if (dx + vx * 0.15 > W / 2) back(vx, false);
    else slideTo(0, vx);
  };

  /** Takes hold of the picture, wherever it has got to. */
  const take = (fingerX: number, fingerY: number) => {
    'worklet';
    for (const v of [x, y, w, p]) cancelAnimation(v);
    if (!flying.get()) {
      x.set(restX);
      y.set(restY);
      w.set(restW);
      p.set(1);
      flying.set(true);
    }
    held.set(true);
    hidden.set(id.get());
    const width = w.get();
    grab.set({ y: fingerY, w: width, p: p.get(), ax: (fingerX - x.get()) / width, ay: (fingerY - y.get()) / width });
  };

  const drag = (fingerX: number, fingerY: number) => {
    'worklet';
    const g = grab.get();
    const down = Math.max(0, fingerY - g.y) / H;
    const width = g.w * Math.max(0.5, 1 - down * PULL_SHRINK);
    w.set(width);
    x.set(fingerX - g.ax * width);
    y.set(fingerY - g.ay * width);
    p.set(g.p * (1 - Math.min(1, down / 0.45) * 0.6));
  };

  /** Let go too early: back onto the page. */
  const settle = (vx: number, vy: number) => {
    'worklet';
    x.set(withSpring(restX, { ...HOME, velocity: vx }));
    y.set(withSpring(restY, { ...HOME, velocity: vy }));
    w.set(withSpring(restW, HOME));
    p.set(withSpring(1, HOME, land));
  };

  const behind = () => {
    'worklet';
    return { transform: [{ translateX: sliding.get() ? -PARALLAX * W * (1 - slide.get() / W) : 0 }] };
  };
  const dim = () => {
    'worklet';
    return { opacity: sliding.get() ? DIM * (1 - slide.get() / W) : 0 };
  };
  /** Parked off to the side rather than see-through: it still gets drawn there. */
  const page = () => {
    'worklet';
    return { transform: [{ translateX: shown.get() ? slide.get() : W * 3 }] };
  };

  return { x, y, w, p, tile, flying, held, hidden, restX, restY, restW, launch, back, goHome, dragSlide, dropSlide, take, drag, settle, behind, dim, page };
}

export type Flight = ReturnType<typeof useFlight>;
