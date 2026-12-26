import { useCallback, useMemo, useState } from 'react';
import { Keyboard, useWindowDimensions } from 'react-native';
import { useNativeGesture, usePanGesture } from 'react-native-gesture-handler';
import {
  cancelAnimation,
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import type Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { headAt, INK, SHEET, SPRING } from './theme';

export type Stage = 'away' | 'peek' | 'full';

const hideKeyboard = () => Keyboard.dismiss();

/**
 * The sheet's motion. One value places it: `y`, where its contents start. The
 * row with Cancel and Done, the search field and the green button are read off
 * `y`, so they follow the finger and turn round with it. The sheet's edge runs
 * ahead of the contents by as much as that first row has come in, which is why
 * what is under the finger stays under it.
 */
export function useSheet(onLeave: () => void) {
  const { height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const full = insets.top + 12 + SHEET.head;
  const peek = Math.min(H - SHEET.peek, H * 0.72);

  const [stage, setStage] = useState<Stage>('away');
  const y = useSharedValue(H);
  /** The contents, which show a moment after the sheet has set off. */
  const ink = useSharedValue(0);
  /** 1 once it is on its way out, when the list sinks into the dark. */
  const leaving = useSharedValue(0);
  /** A sheet that leaves keeps the shape it had. */
  const kept = useSharedValue(0);
  const p = useDerivedValue(() => Math.max(kept.get(), Math.min(1, Math.max(0, (peek - y.get()) / (peek - full)))));
  const top = useDerivedValue(() => y.get() - SHEET.head * headAt(p.get()));

  const scroller = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useSharedValue(0);
  /** Where the list is held while the finger moves the sheet and not the list. */
  const pinned = useSharedValue(0);
  const last = useSharedValue(0);
  const holding = useSharedValue(false);
  const byHead = useSharedValue(false);
  /** A finger is dragging, whichever of the two it moves. */
  const panning = useSharedValue(false);
  /** The touch turned into a drag, so whatever was under it wasn't pressed. */
  const dragged = useSharedValue(false);

  const settle = useCallback(
    (to: Stage, velocity = 0) => {
      'worklet';
      if (to === 'away') {
        const shape = p.get();
        kept.set(shape);
        // The edge comes to rest on the bottom of the screen, whatever shape the sheet leaves in.
        y.set(withSpring(H + SHEET.head * headAt(shape), { ...SPRING, velocity }));
        leaving.set(withTiming(1, { duration: 60 }));
        scheduleOnRN(onLeave);
      } else {
        kept.set(withTiming(0, { duration: 200 }));
        leaving.set(withTiming(0, { duration: 120 }));
        if (to === 'peek') pinned.set(withTiming(0, { duration: 220 }));
      }
      if (to !== 'full') scheduleOnRN(hideKeyboard);
      scheduleOnRN(setStage, to);
      if (to !== 'away') y.set(withSpring(to === 'peek' ? peek : full, { ...SPRING, velocity }));
    },
    [H, full, kept, leaving, onLeave, p, peek, pinned, y],
  );

  const open = useCallback(() => {
    pinned.set(0);
    leaving.set(0);
    // Taken up again while it was still leaving, the contents are there already.
    if (top.get() > H - 8) {
      kept.set(0);
      y.set(H);
      ink.set(0);
      ink.set(withDelay(INK.delay, withTiming(1, INK.config)));
    } else kept.set(withTiming(0, { duration: 200 }));
    setStage('peek');
    y.set(withSpring(peek, SPRING));
  }, [H, ink, kept, leaving, peek, pinned, top, y]);

  const go = useCallback((to: Stage) => settle(to), [settle]);

  const onScroll = useAnimatedScrollHandler((e) => {
    const at = e.contentOffset.y;
    // The list and the sheet share one finger. Until the sheet is all the way up, the list stays put.
    if (holding.get() || y.get() > full + 0.5) {
      if (Math.abs(at - pinned.get()) > 0.1) scrollTo(scroller, 0, pinned.get(), false);
      return;
    }
    // Past its top the list would give for a frame before the sheet takes over.
    if (panning.get() && at < 0) {
      scrollTo(scroller, 0, 0, false);
      scrollY.set(0);
      return;
    }
    scrollY.set(at);
    pinned.set(Math.max(0, at));
  });
  useAnimatedReaction(
    () => pinned.get(),
    (now) => {
      if (y.get() <= full + 0.5 && !holding.get()) return;
      scrollY.set(now);
      scrollTo(scroller, 0, now, false);
    },
  );

  const scroll = useNativeGesture({});
  const pan = usePanGesture({
    simultaneousWith: scroll,
    activeOffsetY: [-6, 6],
    failOffsetX: [-24, 24],
    onBegin: (e) => {
      'worklet';
      dragged.set(false);
      byHead.set(e.absoluteY < y.get() + SHEET.list);
    },
    onActivate: (e) => {
      'worklet';
      dragged.set(true);
      panning.set(true);
      last.set(e.translationY);
      holding.set(false);
    },
    onUpdate: (e) => {
      'worklet';
      const step = e.translationY - last.get();
      last.set(e.translationY);
      if (!holding.get()) {
        const isUp = y.get() <= full + 0.5;
        if (isUp && !byHead.get() && (scrollY.get() > 0.5 || step <= 0)) return;
        cancelAnimation(y);
        holding.set(true);
        if (kept.get() > 0) kept.set(withTiming(0, { duration: 200 }));
        leaving.set(withTiming(0, { duration: 120 }));
        if (scrollY.get() < 0) pinned.set(0);
      }
      const next = y.get() + step;
      if (next >= full) y.set(next);
      else if (byHead.get()) y.set(y.get() + step * 0.25);
      else {
        // All the way up: from here on the same finger scrolls the list.
        y.set(full);
        holding.set(false);
      }
    },
    onDeactivate: (e) => {
      'worklet';
      panning.set(false);
      if (!holding.get() && y.get() <= full + 0.5) return;
      holding.set(false);
      const v = e.velocityY;
      const to = y.get() + v * 0.14;
      settle(to < (full + peek) / 2 ? 'full' : to < peek + (H - peek) * 0.4 ? 'peek' : 'away', v);
    },
    onFinalize: () => {
      'worklet';
      panning.set(false);
      // Taken away by the system mid-drag.
      if (!holding.get()) return;
      holding.set(false);
      settle(y.get() < (full + peek) / 2 ? 'full' : 'peek');
    },
  });

  return useMemo(
    () => ({ H, full, peek, stage, y, p, top, ink, leaving, scroller, onScroll, pan, scroll, dragged, open, go, bottom: insets.bottom }),
    [H, full, peek, stage, y, p, top, ink, leaving, scroller, onScroll, pan, scroll, dragged, open, go, insets.bottom],
  );
}
export type SheetMotion = ReturnType<typeof useSheet>;
