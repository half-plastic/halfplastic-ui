import { useEffect, useState } from 'react';
import { useAnimatedReaction, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { HomeLayout } from './layout';

/** Rows playing at once: four phones in the grid, two large cards. */
const MOST = 2;
/** How much of a stage has to be in view for its preview to start. */
const ENOUGH = 0.5;
const NONE = { from: 0, to: 0 };

type Rows = { from: number; to: number };
type Sizes = { start: number; count: number; height: number; stageTop: number; stageHeight: number; top: number; bottom: number };

/** How much of a row's stage is between the filters and the bottom bar, 0 to 1. */
function inView(row: number, y: number, s: Sizes) {
  'worklet';
  const top = s.start + row * s.height + s.stageTop - y;
  const seen = Math.min(top + s.stageHeight, s.bottom) - Math.max(top, s.top);
  return Math.max(0, seen / s.stageHeight);
}

/** The rows to play, best in view first. `to` is one past the last. */
function bestRows(y: number, s: Sizes): Rows {
  'worklet';
  let from = Math.max(0, Math.floor((y + s.top - s.start) / s.height));
  while (from < s.count && inView(from, y, s) < ENOUGH) {
    if (s.start + from * s.height > y + s.bottom) return { from: 0, to: 0 };
    from += 1;
  }
  let to = from;
  while (to < s.count && inView(to, y, s) >= ENOUGH) to += 1;
  while (to - from > MOST) {
    if (inView(from, y, s) < inView(to - 1, y, s)) from += 1;
    else to -= 1;
  }
  return { from, to };
}

type Props = {
  scrollY: SharedValue<number>;
  /** 1 while the list is slow enough to start something. */
  calm: SharedValue<number>;
  layout: HomeLayout;
  count: number;
  /** Which contents the list holds; what played in the last ones says nothing about these. */
  change: number;
  /** New contents are still fading in. */
  hold: boolean;
};

/**
 * Which rows' previews play. Starting a player costs something, so none starts
 * while the list flies past or changes. Those that have left the screen stop
 * either way.
 */
export function useLiveRows({ scrollY, calm, layout, count, change, hold }: Props): Rows {
  const [rows, setRows] = useState({ ...NONE, change });
  const playing = useSharedValue<Rows>(NONE);

  // The gallery opens first, then things start to move.
  useEffect(() => {
    calm.set(withDelay(300, withTiming(1, { duration: 0 })));
  }, [calm]);

  const { row } = layout;
  const sizes: Sizes = {
    count,
    start: layout.start,
    height: row.height,
    stageTop: row.stageTop,
    stageHeight: row.stageHeight,
    top: layout.chipsBottom,
    bottom: layout.screen - layout.barBottom,
  };

  useAnimatedReaction(
    () => ({ y: scrollY.get(), calm: calm.get() === 1 }),
    (now) => {
      const was = playing.get();
      let { from, to } = was;
      if (hold) {
        from = 0;
        to = 0;
      } else if (now.calm) {
        const best = bestRows(now.y, sizes);
        from = best.from;
        to = best.to;
      } else {
        while (from < to && inView(from, now.y, sizes) === 0) from += 1;
        while (to > from && inView(to - 1, now.y, sizes) === 0) to -= 1;
      }
      if (from === was.from && to === was.to) return;
      playing.set({ from, to });
      scheduleOnRN(setRows, { from, to, change });
    },
    [sizes, hold, change],
  );

  return rows.change === change ? rows : NONE;
}
