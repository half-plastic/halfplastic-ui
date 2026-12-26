import { usePanGesture } from 'react-native-gesture-handler';
import {
  cancelAnimation,
  Easing,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnUI } from 'react-native-worklets';

import { SPRING } from '../theme';

/** Faster than this and a drag is a flick. */
const FLICK = 300;
/** How much of the finger the pages still follow past the first and the last. */
const GIVE = 0.35;

export type Years = {
  /** Which page is in view, fractional while they move. */
  pos: SharedValue<number>;
  /** Where the names of the years are, on the same scale. A tap sends the pages there at once; the names still have to travel. */
  lead: SharedValue<number>;
  /** The page a tap left behind, fading out in place, or -1. */
  left: SharedValue<number>;
  /** How far the new page has faded in over it. */
  fade: SharedValue<number>;
};

/**
 * Two ways from one year to another. Swiping moves the pages side by side.
 * Tapping a year's name moves nothing: the page fades in over the old one,
 * and only the names slide along.
 */
export function useYears(count: number, stride: number) {
  const pos = useSharedValue(0);
  const lag = useSharedValue(0);
  const left = useSharedValue(-1);
  const fade = useSharedValue(1);
  /** The year the pages are at or on their way to, so that a swipe can catch them mid-glide and still count. */
  const target = useSharedValue(0);
  const held = useSharedValue(false);
  const grabbed = useSharedValue(0);
  const start = useSharedValue(0);
  const lead = useDerivedValue(() => pos.get() + lag.get());
  const last = count - 1;

  const letGo = (speed: number) => {
    'worklet';
    if (!held.get()) return;
    held.set(false);
    const p = pos.get();
    const f = target.get();
    const way = Math.sign(speed);
    // One year per swipe, however hard. A flick back the way it came only undoes the drag.
    const want = Math.abs(speed) < FLICK ? Math.round(p) : way === Math.sign(p - grabbed.get()) ? f + way : f;
    const to = Math.max(0, Math.min(last, Math.max(f - 1, Math.min(f + 1, want))));
    target.set(to);
    pos.set(withSpring(to, { ...SPRING, velocity: Math.max(-6, Math.min(6, speed / stride)) }));
  };

  const pan = usePanGesture({
    activeOffsetX: [-8, 8],
    failOffsetY: [-12, 12],
    onActivate: (e) => {
      'worklet';
      held.set(true);
      cancelAnimation(pos);
      grabbed.set(pos.get());
      start.set(pos.get() + e.translationX / stride);
    },
    onUpdate: (e) => {
      'worklet';
      const p = start.get() - e.translationX / stride;
      pos.set(p < 0 ? p * GIVE : p > last ? last + (p - last) * GIVE : p);
    },
    onDeactivate: (e) => {
      'worklet';
      letGo(-e.velocityX);
    },
    // A drag the system takes away ends here only.
    onFinalize: () => {
      'worklet';
      letGo(0);
    },
  });

  const goTo = (to: number) => {
    scheduleOnUI(() => {
      'worklet';
      if (to === target.get()) return;
      const here = Math.round(pos.get());
      cancelAnimation(pos);
      target.set(to);
      lag.set(pos.get() + lag.get() - to);
      lag.set(withTiming(0, { duration: 250, easing: Easing.out(Easing.quad) }));
      left.set(here);
      pos.set(to);
      fade.set(0);
      fade.set(withSpring(1, SPRING));
    });
  };

  const years: Years = { pos, lead, left, fade };
  return { years, pan, goTo };
}
