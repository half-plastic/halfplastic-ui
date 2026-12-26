import {
  cancelAnimation,
  useDerivedValue,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';

import { pieces } from './data';
import { GAP, SPRING, type Layout } from './theme';

/** The feed goes round and round. It starts in the middle, far from both ends. */
export const LOOPS = 60;
export const COUNT = pieces.length;

const mix = (a: number, b: number, t: number) => {
  'worklet';
  return a + (b - a) * t;
};

/** The smaller of the two, with the corner where they cross rounded off. */
const softMin = (a: number, b: number, k: number) => {
  'worklet';
  if (k <= 0) return Math.min(a, b);
  const h = Math.max(0, k - Math.abs(a - b)) / k;
  return Math.min(a, b) - (h * h * k) / 4;
};

/** Where piece `i` is in the feed's content: of all its turns, the one nearest the middle of the screen. */
export function placeOf(i: number, scroll: number, l: Layout) {
  'worklet';
  const loop = COUNT * l.pitch;
  const middle = scroll + (l.H - l.feedTop) / 2 - l.card / 2;
  return i * l.pitch + Math.round((middle - i * l.pitch) / loop) * loop;
}

/**
 * One card's trip to its page and back, all of it read off `p`: 0 is the card
 * in the feed, 1 the open page. The spring, the finger and whatever catches it
 * halfway only ever move `p`, so nothing can jump.
 */
export function useFlight(l: Layout, scrollY: SharedValue<number>) {
  const p = useSharedValue(0);
  /** The overlay is on screen. */
  const shown = useSharedValue(false);
  /** On its way back to the feed, with nobody holding it. */
  const homing = useSharedValue(false);
  const active = useSharedValue(0);
  /** The open card's place in the feed's content. */
  const place = useSharedValue(0);
  /** How far the open page is scrolled. */
  const pageY = useSharedValue(0);

  /** The panel's edges on screen, the card's top, and how high it may be seen: it comes out from under the header. */
  const box = useDerivedValue(() => {
    const t = p.get();
    const card = place.get() - scrollY.get() + l.feedTop;
    const top = mix(card, l.top, t);
    return {
      card,
      top,
      bottom: mix(card + l.card, l.H, t),
      clip: Math.max(top, mix(l.headerBottom, l.top, t)),
    };
  });

  /** How far the object and the words are from their places on the page. */
  const drift = useDerivedValue(() => {
    const left = 1 - p.get();
    const travel = l.travel + pageY.get();
    const gap = box.get().card + l.objectInCard - l.objectOnPage + pageY.get();
    // Coming home it goes with the words, under your finger, until it is over
    // its own place in the feed, and waits there while they fall away.
    const object =
      gap > 0 && gap < travel ? softMin(left * travel, gap, Math.min(48, gap, travel - gap)) : gap * left;
    return { words: left * travel, object };
  });

  const land = () => {
    'worklet';
    shown.set(false);
    homing.set(false);
  };

  const open = (i: number) => {
    'worklet';
    active.set(i);
    place.set(placeOf(i, scrollY.get(), l));
    pageY.set(0);
    p.set(0);
    shown.set(true);
    homing.set(false);
    // The panel first turns up exactly over its card. Only then does the clock
    // start, so the work of showing it can't eat the first frames of the move.
    requestAnimationFrame(() => {
      'worklet';
      if (p.get() === 0) p.set(withSpring(1, SPRING));
    });
  };

  const goHome = (velocity: number) => {
    'worklet';
    homing.set(true);
    if (p.get() <= 0) {
      land();
      return;
    }
    p.set(
      withSpring(0, { ...SPRING, velocity }, (done) => {
        'worklet';
        if (done) land();
      }),
    );
  };

  const goBack = (velocity: number) => {
    'worklet';
    homing.set(false);
    p.set(withSpring(1, { ...SPRING, velocity }));
  };

  const hold = () => {
    'worklet';
    cancelAnimation(p);
    homing.set(false);
  };

  return { p, shown, homing, active, place, pageY, box, drift, open, goHome, goBack, hold };
}

export type Flight = ReturnType<typeof useFlight>;

/** How far a card in the feed steps aside to let the open one grow. The gap between them stays what it was. */
export function stepAside(at: number, place: number, box: { card: number; top: number; bottom: number }, card: number) {
  'worklet';
  if (at === place) return 0;
  return at < place ? box.top - box.card : box.bottom - (box.card + card);
}

/** From the header's bottom edge to the nearest end of the panel behind it; negative over a gap. */
export function depthBehind(edge: number, scroll: number, l: Layout, open: boolean, box: { top: number }) {
  'worklet';
  if (open) return edge >= box.top ? edge - box.top : box.top - GAP - edge;
  const y = scroll + edge - l.feedTop;
  const into = y - Math.floor(y / l.pitch) * l.pitch;
  return Math.min(into, l.card - into);
}
