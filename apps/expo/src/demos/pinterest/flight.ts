import { createContext, use } from 'react';
import { useWindowDimensions } from 'react-native';
import type Animated from 'react-native-reanimated';
import {
  cancelAnimation,
  scrollTo,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type AnimatedRef,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import type { Pin } from './data';
import type { Rect } from './layout';
import { HOME, MARGIN, OPEN } from './theme';

/** A grid that pins can fly out of and back into. */
export type Source = {
  /** The pins you can swipe between, in the grid's order, and where their pictures are in it. */
  pins: Pin[];
  rects: Rect[];
  /** Where the grid starts in its scroll view. */
  gridY: SharedValue<number>;
  scrollY: SharedValue<number>;
  maxScroll: SharedValue<number>;
  scroller: AnimatedRef<Animated.ScrollView>;
  /** What's pinned above the grid covers this much. */
  top: number;
};

type Mode =
  /** Nothing open: the layer behind sits still. */
  | 'idle'
  /** The layer behind grows with the pin, as if you were zooming into it. */
  | 'zoom'
  /** The layer behind waits a little enlarged, and settles as the pin comes home. */
  | 'behind';

/** How much bigger than life the feed waits behind an open pin. */
const BEHIND_SCALE = 0.2;
/** How dark it is once the page over it has faded. */
const BEHIND_DIM = 0.87;
/** The picture shrinks by this much for every screen height you drag it. */
const DRAG_SHRINK = 0.37;

/**
 * One pin's trip between a grid and its page. Everything that moves follows
 * the picture: `x`, `y` and `k` place it (`k` is its size against the open
 * page's), the page hangs off it at the same scale, and the grid behind is
 * placed from it too. So it can be caught at any point, dragged and let go
 * without anything jumping.
 */
export function useFlight(source: Source | null, onLanded: () => void, covered?: SharedValue<boolean>) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  /** Where the picture sits on its page before you scroll. */
  const restX = MARGIN;
  const restY = insets.top;
  const restW = W - MARGIN * 2;

  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const k = useSharedValue(1);
  const progress = useSharedValue(0);
  /** The page around the picture. */
  const chrome = useSharedValue(0);
  /** The buttons over the picture, which wait for it to land. */
  const corners = useSharedValue(0);
  const mode = useSharedValue<Mode>('idle');
  const flying = useSharedValue(false);
  /** On its way back, and all but there: the grid can have the touches again. */
  const homing = useSharedValue(false);
  /** Out of sight until the picture has been drawn. */
  const shown = useSharedValue(false);
  const from = useSharedValue<Rect>({ x: 0, y: 0, width: 1, height: 1 });
  const active = useSharedValue(0);
  /** The pin whose copy is in the air, so its own place in the grid is empty. */
  const hidden = useSharedValue('');
  /** How far each page has been scrolled. */
  const scrolls = useSharedValue<Record<number, number>>({});
  const grab = useSharedValue({ x: 0, y: 0, k: 1, p: 1, ax: 0, ay: 0 });

  const rectOf = (i: number): Rect => {
    'worklet';
    if (!source) return from.get();
    const r = source.rects[i];
    return { x: r.x, y: r.y + source.gridY.get() - source.scrollY.get(), width: r.width, height: r.height };
  };

  /** Scrolls the grid, unseen, so that the pin is there to come back to. */
  const bringIntoView = (i: number) => {
    'worklet';
    if (!source) return;
    const r = rectOf(i);
    if (r.y >= source.top && r.y + r.height <= H - insets.bottom - 70) return;
    const to = Math.min(source.maxScroll.get(), Math.max(0, r.y + source.scrollY.get() - source.top - MARGIN));
    source.scrollY.set(to);
    scrollTo(source.scroller, 0, to, false);
  };

  const setActive = (i: number) => {
    'worklet';
    if (!source || active.get() === i) return;
    active.set(i);
    hidden.set(source.pins[i].id);
    bringIntoView(i);
  };

  const launch = (i: number) => {
    'worklet';
    if (!source) return;
    const r = rectOf(i);
    active.set(i);
    from.set(r);
    x.set(r.x);
    y.set(r.y);
    k.set(r.width / restW);
    homing.set(false);
    progress.set(0);
    mode.set('zoom');
    flying.set(true);
    hidden.set(source.pins[i].id);
    shown.set(true);
    covered?.set(true);
    scrolls.set({});
    chrome.set(0);
    corners.set(0);
    x.set(withSpring(restX, OPEN));
    y.set(withSpring(restY, OPEN));
    k.set(withSpring(1, OPEN));
    chrome.set(withTiming(1, { duration: 50 }));
    corners.set(withDelay(240, withTiming(1, { duration: 70 })));
    progress.set(
      withSpring(1, OPEN, (done) => {
        if (!done) return;
        flying.set(false);
        mode.set('behind');
      }),
    );
  };

  /** Lifts the picture off its page, wherever it has got to. */
  const lift = () => {
    'worklet';
    homing.set(false);
    cancelAnimation(x);
    cancelAnimation(y);
    cancelAnimation(k);
    cancelAnimation(progress);
    if (!flying.get()) {
      x.set(restX);
      y.set(restY - (scrolls.get()[active.get()] ?? 0));
      k.set(1);
      progress.set(1);
      mode.set('behind');
      flying.set(true);
    }
    chrome.set(withTiming(0, { duration: 70 }));
    corners.set(withTiming(0, { duration: 70 }));
  };

  const take = (fingerX: number, fingerY: number) => {
    'worklet';
    lift();
    grab.set({
      x: fingerX,
      y: fingerY,
      k: k.get(),
      p: progress.get(),
      ax: (fingerX - x.get()) / k.get(),
      ay: (fingerY - y.get()) / k.get(),
    });
  };

  const drag = (fingerX: number, fingerY: number) => {
    'worklet';
    const g = grab.get();
    const down = Math.max(0, fingerY - g.y) / H;
    const size = g.k * Math.max(0.5, 1 - down * DRAG_SHRINK);
    k.set(size);
    x.set(fingerX - g.ax * size);
    y.set(fingerY - g.ay * size);
    progress.set(g.p * (1 - Math.min(1, down / 0.6) * 0.4));
  };

  const goHome = (vx: number, vy: number) => {
    'worklet';
    const r = rectOf(active.get());
    homing.set(true);
    covered?.set(false);
    x.set(withSpring(r.x, { ...HOME, velocity: vx }));
    y.set(withSpring(r.y, { ...HOME, velocity: vy }));
    k.set(withSpring(r.width / restW, HOME));
    progress.set(
      withSpring(0, HOME, (done) => {
        if (!done) return;
        hidden.set('');
        shown.set(false);
        mode.set('idle');
        scheduleOnRN(onLanded);
      }),
    );
  };

  /** Let go too early: back to the open page. */
  const goBack = (vx: number, vy: number) => {
    'worklet';
    const i = active.get();
    covered?.set(true);
    x.set(withSpring(restX, { ...HOME, velocity: vx }));
    y.set(withSpring(restY - (scrolls.get()[i] ?? 0), { ...HOME, velocity: vy }));
    k.set(withSpring(1, HOME));
    chrome.set(withDelay(60, withTiming(1, { duration: 160 })));
    corners.set(withDelay(200, withTiming(1, { duration: 120 })));
    progress.set(
      withSpring(1, HOME, (done) => {
        if (!done) return;
        flying.set(false);
        mode.set('behind');
      }),
    );
  };

  /** The layer behind the pin. */
  const behind = () => {
    'worklet';
    const m = mode.get();
    let scale = 1;
    let tx = 0;
    let ty = 0;
    if (m === 'zoom') {
      const r = from.get();
      scale = (k.get() * restW) / r.width;
      tx = x.get() - scale * r.x;
      ty = y.get() - scale * r.y;
    } else if (m === 'behind') {
      scale = 1 + BEHIND_SCALE * progress.get();
      tx = ((1 - scale) * W) / 2;
      ty = ((1 - scale) * H) / 2;
    }
    return { transform: [{ translateX: tx }, { translateY: ty }, { scale }] };
  };

  const dim = () => {
    'worklet';
    const p = Math.min(1, Math.max(0, progress.get()));
    const m = mode.get();
    return { opacity: m === 'idle' ? 0 : m === 'zoom' ? Math.min(1, p * 1.3) : p * (BEHIND_DIM + (1 - BEHIND_DIM) * chrome.get()) };
  };

  /** The page, placed so that its picture is where the flight says. */
  const page = () => {
    'worklet';
    // Parked off to the side rather than see-through: it still gets drawn there.
    if (!shown.get()) return { transform: [{ translateX: W * 4 }, { translateY: 0 }, { scale: 1 }] };
    if (!flying.get()) return { transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }] };
    const s = k.get();
    return {
      transform: [
        { translateX: x.get() - s * restX },
        { translateY: y.get() - s * (restY - (scrolls.get()[active.get()] ?? 0)) },
        { scale: s },
      ],
    };
  };

  return { x, y, k, progress, chrome, corners, flying, homing, active, hidden, scrolls, setActive, launch, lift, take, drag, goHome, goBack, behind, dim, page };
}

export type Flight = ReturnType<typeof useFlight>;

export type HostValue = {
  open: (source: Source, index: number) => void;
  hidden: SharedValue<string>;
};

/** The nearest layer that can open a pin over itself. */
export const HostContext = createContext<HostValue | null>(null);

export function useHost() {
  const host = use(HostContext);
  if (!host) throw new Error('Pins need a PinHost above them.');
  return host;
}
