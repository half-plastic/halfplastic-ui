import { useCallback, useMemo, useState } from 'react';
import { usePanGesture } from 'react-native-gesture-handler';
import {
  cancelAnimation,
  Easing,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { tapHaptic } from '@/utils/haptics';
import type { Fit } from './fit';
import { LEAN, LETTERS_HOLD, PRINTED, SHEET, STOPS, TEAR, TEAR_RIGHT } from './theme';

const RESTING = 0;
const COMING_OFF = 1;
const LAYING_DOWN = 2;
const HELD = 3;

/** What each page's entrance runs on: ms since the sheet over it was gone. */
export type Clocks = Record<'cover' | 'gift' | 'numbers' | 'quote', SharedValue<number>>;
const LENGTH = { cover: 1400, gift: 1000, numbers: 2700, quote: 3300 };
/** When the gift card starts to show. */
export const GIFT_SHOWN = 333;
/** The top half of the cover waits for the sticker and the crack. */
const COVER_HOLD = 716;

const SPRING = { mass: 1, stiffness: 190, damping: 27 };

/** One sheet is ever on the move, so this is the whole state of the stack. */
export type Book = {
  /** The topmost sheet that is still there. */
  top: SharedValue<number>;
  /** How far the fold has come from the top right corner, in points along its own normal. */
  fold: SharedValue<number>;
  /** The fold's lean off vertical, in radians. */
  lean: SharedValue<number>;
  clocks: Clocks;
};

export function useBook(fit: Fit) {
  const { width: W, height: H } = fit;
  const top = useSharedValue<number>(SHEET.upper);
  const fold = useSharedValue(0);
  const lean = useSharedValue(LEAN[0]);
  const phase = useSharedValue(RESTING);
  const goal = useSharedValue<number>(SHEET.upper);
  /** Bumped to make the stack take its next step towards `goal`. */
  const kick = useSharedValue(0);
  const speed = useSharedValue(0);
  const cover = useSharedValue(0);
  const gift = useSharedValue(0);
  const numbers = useSharedValue(0);
  const quote = useSharedValue(0);
  const clocks = useMemo(() => ({ cover, gift, numbers, quote }), [cover, gift, numbers, quote]);
  /** The sheet in front, once things are still: what VoiceOver may read. */
  const [front, setFront] = useState<number>(SHEET.upper);

  const settings = useMemo(() => {
    const full = LEAN.map((a) => W * Math.cos(a) + H * Math.sin(a));
    return { full, tearRight: fit.y(TEAR_RIGHT) };
  }, [W, H, fit]);

  const clockOf = (sheet: number) => {
    'worklet';
    return sheet === SHEET.gift
      ? { value: gift, end: LENGTH.gift }
      : sheet === SHEET.numbers
        ? { value: numbers, end: LENGTH.numbers }
        : sheet === SHEET.quote
          ? { value: quote, end: LENGTH.quote }
          : null;
  };
  const play = (sheet: number) => {
    'worklet';
    const c = clockOf(sheet);
    if (c) {
      c.value.set(0);
      c.value.set(withTiming(c.end, { duration: c.end, easing: Easing.linear }));
    }
  };
  const blank = (sheet: number) => {
    'worklet';
    const c = clockOf(sheet);
    if (c) {
      cancelAnimation(c.value);
      c.value.set(0);
    }
  };
  const finish = (sheet: number) => {
    'worklet';
    const c = clockOf(sheet);
    if (c) {
      cancelAnimation(c.value);
      c.value.set(c.end);
    }
  };

  /** Puts a sheet that was off back at the far end of its travel. */
  const reach = (sheet: number) => {
    'worklet';
    top.set(sheet);
    lean.set(LEAN[sheet]);
    fold.set(settings.full[sheet]);
    finish(sheet);
    if (sheet === SHEET.lower) {
      // The card would stand out above the cover's tear: it goes as the cover comes.
      gift.set(GIFT_SHOWN + 320);
      gift.set(withTiming(GIFT_SHOWN, { duration: 260, easing: Easing.linear }));
    }
  };

  const step = () => {
    'worklet';
    const t = top.get();
    const to = goal.get();
    const v = speed.get();
    speed.set(0);
    if (phase.get() === RESTING && to === t) {
      scheduleOnRN(setFront, t);
      return;
    }
    if (to > t) {
      const fresh = fold.get() < 1 && Math.abs(v) < 1;
      if (fold.get() < 1) blank(t + 1);
      const chained = phase.get() === RESTING;
      phase.set(COMING_OFF);
      if (fresh) {
        const curve = t === SHEET.upper ? TEAR.upper : t === SHEET.lower ? TEAR.lower : TEAR.sheet;
        const hold = t === SHEET.upper ? COVER_HOLD : chained && (t === SHEET.coral || t === SHEET.lime) ? LETTERS_HOLD : 0;
        lean.set(LEAN[t]);
        fold.set(0);
        fold.set(withDelay(hold, withTiming(settings.full[t], curve)));
      } else {
        lean.set(withSpring(LEAN[t], SPRING));
        // Aimed past the edge, so that it leaves at speed and doesn't creep.
        fold.set(withSpring(settings.full[t] + 160, { ...SPRING, velocity: Math.max(v, 0) }));
      }
      return;
    }
    // Back: lay this one flat if it is up, then bring the one before it over.
    let sheet = t;
    if (phase.get() === RESTING && fold.get() < 1) {
      sheet = t - 1;
      reach(sheet);
    }
    phase.set(LAYING_DOWN);
    if (fold.get() >= settings.full[sheet] - 1 && Math.abs(v) < 1) {
      fold.set(withTiming(0, TEAR.back));
    } else {
      lean.set(withSpring(LEAN[sheet], SPRING));
      fold.set(withSpring(0, { ...SPRING, velocity: Math.min(v, 0), overshootClamping: true }));
    }
  };

  // The end of a sheet's travel.
  useAnimatedReaction(
    () => {
      const p = phase.get();
      if (p === COMING_OFF && fold.get() >= settings.full[top.get()] - 0.5) return COMING_OFF;
      if (p === LAYING_DOWN && fold.get() <= 0.5) return LAYING_DOWN;
      return RESTING;
    },
    (done) => {
      if (done === RESTING) return;
      cancelAnimation(fold);
      cancelAnimation(lean);
      phase.set(RESTING);
      fold.set(0);
      let t = top.get();
      if (done === COMING_OFF) {
        t += 1;
        if (t === STOPS[STOPS.length - 1]) {
          // The blank cover under everything looks exactly like the first
          // sheets before their entrance, so the stack is simply put back.
          t = SHEET.upper;
          goal.set(SHEET.lower);
          blank(SHEET.gift);
          blank(SHEET.numbers);
          blank(SHEET.quote);
          cover.set(0);
          cover.set(withTiming(LENGTH.cover, { duration: LENGTH.cover, easing: Easing.linear }));
        } else {
          play(t);
        }
        top.set(t);
      }
      lean.set(LEAN[t]);
      kick.set(kick.get() + 1);
    },
  );

  useAnimatedReaction(
    () => kick.get(),
    (now, before) => {
      if (before !== null && now !== before) step();
    },
  );

  /** Called once everything the cover needs is there. */
  const open = useCallback(() => {
    scheduleOnUI(() => {
      'worklet';
      goal.set(SHEET.lower);
      cover.set(withTiming(LENGTH.cover, { duration: LENGTH.cover, easing: Easing.linear }));
      kick.set(kick.get() + 1);
    });
  }, [cover, goal, kick]);

  /** Buttons say which page they are on. Pressed while that page is already leaving, back means stay. */
  const turn = useCallback(
    (from: number, way: 1 | -1) => {
      scheduleOnUI(() => {
        'worklet';
        if (phase.get() === HELD) return;
        const t = top.get();
        let to = from;
        if (way === 1) {
          for (let i = STOPS.length - 1; i >= 0; i--) if (STOPS[i] > from) to = STOPS[i];
        } else if (!(t === from && phase.get() === COMING_OFF)) {
          for (let i = 0; i < STOPS.length; i++) if (STOPS[i] < from) to = STOPS[i];
        }
        if (to === goal.get() && phase.get() !== RESTING) return;
        goal.set(to);
        if (phase.get() !== RESTING) cancelAnimation(fold);
        kick.set(kick.get() + 1);
      });
    },
    [fold, goal, kick, phase, top],
  );

  // --- The finger ---------------------------------------------------------

  const heldX = useSharedValue(0);
  const heldY = useSharedValue(0);
  const gain = useSharedValue(1);
  /** Where the sheet was picked up: 0 flat, 1 all the way off, 0.5 in between. */
  const picked = useSharedValue(0);
  const armed = useSharedValue(false);
  const downX = useSharedValue(0);

  const pan = usePanGesture({
    // Nothing scrolls here, so any direction will do.
    minDistance: 12,
    maxPointers: 1,
    onBegin: (e) => {
      'worklet';
      downX.set(e.x);
    },
    onActivate: (e) => {
      'worklet';
      armed.set(false);
      let t = top.get();
      if (t === SHEET.upper) return;
      const flat = fold.get() < 1;
      // Translation is counted from here on, so it can't tell which way this is going.
      const pullingBack = e.x > downX.get();
      if (flat && pullingBack) {
        if (t <= SHEET.gift - 1) return;
        t -= 1;
        reach(t);
      }
      cancelAnimation(fold);
      cancelAnimation(lean);
      if (flat && !pullingBack) blank(t + 1);
      phase.set(HELD);
      picked.set(!flat ? 0.5 : pullingBack ? 1 : 0);
      gain.set(flat && pullingBack ? 2.4 : 1);
      // The spot the sheet's corner is folded over to right now.
      const cy = t === SHEET.lower ? settings.tearRight : 0;
      const a = lean.get();
      const far = Math.max(0, fold.get() - cy * Math.sin(a));
      heldX.set(W - 2 * far * Math.cos(a) - e.translationX * gain.get());
      heldY.set(cy + 2 * far * Math.sin(a) - e.translationY * gain.get());
      armed.set(true);
    },
    onUpdate: (e) => {
      'worklet';
      if (!armed.get()) return;
      const t = top.get();
      const cy = t === SHEET.lower ? settings.tearRight : 0;
      // The fold is halfway between the corner and the finger, square to the
      // line between them: that is what puts the corner under the finger.
      const vx = W - (heldX.get() + e.translationX * gain.get());
      const vy = heldY.get() + e.translationY * gain.get() - cy;
      const pull = Math.hypot(vx, vy);
      const sure = Math.min(1, pull / 110);
      const free = Math.min(0.8, Math.max(0.03, Math.atan2(vy, Math.max(vx, 1))));
      const a = LEAN[t] + (free - LEAN[t]) * sure;
      const far = Math.max(0, (vx * Math.cos(a) + vy * Math.sin(a)) / 2);
      lean.set(a);
      fold.set(Math.min(settings.full[t] + 40, far + cy * Math.sin(a)));
    },
    onDeactivate: (e) => {
      'worklet';
      if (!armed.get()) return;
      armed.set(false);
      const t = top.get();
      const a = lean.get();
      const v = ((-e.velocityX * Math.cos(a) + e.velocityY * Math.sin(a)) / 2) * gain.get();
      const full = settings.full[t];
      const landing = fold.get() + v * 0.2;
      // The fold covers half the finger's way, so from flat this is a pull of
      // about half the screen, or a short flick.
      const cy = t === SHEET.lower ? settings.tearRight : 0;
      const off = landing > (picked.get() === 0 ? cy * Math.sin(a) + W * 0.25 : picked.get() === 1 ? full * 0.74 : full * 0.5);
      let to: number = t;
      if (off || (PRINTED[t] && t > SHEET.gift && picked.get() === 0)) {
        for (let i = STOPS.length - 1; i >= 0; i--) if (STOPS[i] > t) to = STOPS[i];
      } else {
        for (let i = 0; i < STOPS.length; i++) if (STOPS[i] <= t) to = STOPS[i];
      }
      goal.set(to);
      speed.set(Math.abs(v) < 30 ? (to > t ? 30 : -30) : v);
      if ((picked.get() === 0) === off) scheduleOnRN(tapHaptic);
      kick.set(kick.get() + 1);
    },
    onFinalize: () => {
      'worklet';
      // Taken away without a release (a call, the app switcher).
      if (!armed.get()) return;
      armed.set(false);
      let to = SHEET.lower as number;
      for (let i = 0; i < STOPS.length; i++) if (STOPS[i] <= top.get()) to = STOPS[i];
      goal.set(to);
      kick.set(kick.get() + 1);
    },
  });

  /** 0 on paper, 1 on a sheet of letters: what the clock and the close button lie on. */
  const printed = useDerivedValue(() => {
    const t = top.get();
    const p = Math.min(1, Math.max(0, (fold.get() / settings.full[t] - 0.52) / 0.14));
    return (PRINTED[t] ? 1 : 0) * (1 - p) + (PRINTED[t + 1] ? 1 : 0) * p;
  });

  const book = useMemo(() => ({ top, fold, lean, clocks }), [top, fold, lean, clocks]);
  return { book, front, open, turn, pan, printed };
}
