import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import {
  cancelAnimation,
  Easing,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import type { Demo } from '@/data/demos';
import { demosIn } from '@/data/filters';
import { END_MARK_HEIGHT, useHomeLayout, type HomeLayout } from './layout';

/** Old cards go, over the skeleton of the new ones. */
const OUT = { duration: 150, easing: Easing.inOut(Easing.quad) };
/** Each new row comes in over its skeleton, the ones below a little later. */
const IN = { duration: 230, easing: Easing.out(Easing.quad) };
const STAGGER = 45;
/** A still that hasn't loaded by then isn't waited for. */
const PATIENCE = 2000;
/** The most rows that can be on screen at once. */
const ROWS = 4;

/** What the list holds and which part of it is on screen. */
export type Contents = {
  /** Counts the changes. */
  id: number;
  filter: string | null;
  large: boolean;
  /** Where the list is scrolled to when it gets there. */
  at: number;
  /** The rows on screen at that point. */
  from: number;
  to: number;
};

/** Two shared values and a row's own say how much of a row can be seen; its skeleton shows as much of itself as is missing. */
export type Reveal = {
  /** The list as a whole. */
  list: SharedValue<number>;
  /** Each row on screen, from the top. */
  rows: SharedValue<number>[];
  /** Whether the list has been scrolled to where the skeleton is. */
  landed: SharedValue<boolean>;
};

export function rowsOf(contents: Pick<Contents, 'filter' | 'large'>): Demo[][] {
  const items = demosIn(contents.filter);
  if (contents.large) return items.map((d) => [d]);
  const rows: Demo[][] = [];
  for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2));
  return rows;
}

/** The rows on screen with the list at an offset. */
function onScreen(at: number, count: number, { row, start, screen, chipsBottom }: HomeLayout) {
  const from = Math.min(count - 1, Math.max(0, Math.floor((at + chipsBottom - start) / row.height)));
  const to = Math.min(count, from + ROWS, Math.max(from + 1, Math.ceil((at + screen - start) / row.height)));
  return { from, to };
}

/** The middle of what can be seen of the list, from the top of the screen. */
function middleOf(layout: HomeLayout, y: number) {
  return (Math.max(layout.chipsBottom, layout.start - y) + layout.screen - layout.end) / 2;
}

function clear({ list, rows, landed }: Reveal, count: number) {
  'worklet';
  for (let i = 0; i < rows.length; i++) rows[i].set(i < count ? 0 : 1);
  landed.set(true);
  list.set(1);
}

type Props = {
  /** What has been asked for. */
  filter: string | null;
  large: boolean;
  scrollY: SharedValue<number>;
  list: RefObject<{ scrollToOffset: (to: { offset: number; animated: boolean }) => void } | null>;
};

/**
 * Takes the list from one filter or layout to the next. The old cards fade to
 * a skeleton that already stands where the new ones will, then each row fades
 * in once its stills are drawn. Asking for something else in the middle carries
 * on from whatever can be seen at that moment.
 */
export function useContents({ filter, large, scrollY, list }: Props) {
  const reducedMotion = useReducedMotion();
  const layout = useHomeLayout(large);
  const [shown, setShown] = useState<Contents>({ id: 0, filter, large, at: 0, from: 0, to: 0 });
  const shownLayout = useHomeLayout(shown.large);
  const [skeleton, setSkeleton] = useState<Contents | null>(null);

  const whole = useSharedValue(1);
  const landed = useSharedValue(true);
  const row0 = useSharedValue(1);
  const row1 = useSharedValue(1);
  const row2 = useSharedValue(1);
  const row3 = useSharedValue(1);
  const reveal: Reveal = { list: whole, rows: [row0, row1, row2, row3], landed };

  /** On its way: the old cards are fading for it. */
  const next = useRef<Contents | null>(null);
  /** In the list, with rows still to come. */
  const arriving = useRef<{ contents: Contents; ready: Set<number>; since: number | null; done: number } | null>(null);
  /** The animation the last change of layout held on to, for as long as the list stays there. */
  const held = useRef<{ slug: string; at: number } | null>(null);
  const changes = useRef(0);

  const plan = (): Contents => {
    const y = Math.max(0, scrollY.get());
    const rows = rowsOf({ filter, large });
    let at = y;
    if (filter !== shown.filter) {
      // Up to the first result, unless the title is still in view.
      at = Math.min(y, layout.stick);
      held.current = null;
    } else if (y > 0) {
      // Another layout: the one in the middle of the screen stays in the middle.
      const before = rowsOf(shown);
      const index = Math.floor((y + middleOf(shownLayout, y) - shownLayout.start) / shownLayout.row.height);
      const same = held.current && Math.abs(held.current.at - y) < 1 ? held.current.slug : null;
      const slug = same ?? before[Math.min(before.length - 1, Math.max(0, index))][0].slug;

      const { row, start, end, screen, stick } = layout;
      const place = rows.findIndex((r) => r.some((d) => d.slug === slug));
      const furthest = Math.max(stick, start + rows.length * row.height + END_MARK_HEIGHT + end - screen);
      const centred = start + (place + 0.5) * row.height - middleOf(layout, stick);
      at = Math.round(Math.min(furthest, Math.max(Math.min(y, stick), centred)));
      held.current = { slug, at };
    }
    changes.current += 1;
    return { id: changes.current, filter, large, at, ...onScreen(at, rows.length, layout) };
  };

  const finish = (id: number) => {
    const now = arriving.current;
    if (!now || now.contents.id !== id) return;
    now.done += 1;
    if (now.done < now.contents.to - now.contents.from || next.current) return;
    arriving.current = null;
    setSkeleton(null);
  };

  const bring = (place: number) => {
    const now = arriving.current;
    if (!now || now.since === null) return;
    const { id } = now.contents;
    const wait = reducedMotion ? 0 : Math.max(0, now.since + place * STAGGER - Date.now());
    const arrive = withTiming(1, IN, (done) => {
      'worklet';
      if (done) scheduleOnRN(finish, id);
    });
    reveal.rows[place].set(wait ? withDelay(wait, arrive) : arrive);
  };

  /** A row of the list has everything it needs to be seen. */
  const onReady = (id: number, place: number) => {
    const now = arriving.current;
    if (!now || now.contents.id !== id || now.ready.has(place)) return;
    now.ready.add(place);
    if (next.current) return;
    if (now.since === null) {
      now.since = Date.now();
      scheduleOnUI(clear, reveal, now.contents.to - now.contents.from);
    }
    bring(place);
  };

  const swap = () => {
    const contents = next.current;
    if (!contents) return;
    next.current = null;
    arriving.current = { contents, ready: new Set(), since: null, done: 0 };
    setShown(contents);
  };

  // Only when something else is asked for: the rest is read as it is by then.
  useEffect(() => {
    if (filter === shown.filter && large === shown.large) {
      // Asked for again before it had gone: it comes back from where it is.
      if (!next.current) return;
      next.current = null;
      whole.set(withTiming(1, IN));
      const now = arriving.current;
      if (now) {
        landed.set(true);
        now.done = 0;
        now.ready.forEach(bring);
      } else {
        setSkeleton(null);
      }
      return;
    }
    const contents = plan();
    next.current = contents;
    landed.set(false);
    // Where the skeleton goes depends on how far the list has scrolled, which is only known now.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSkeleton(contents);
    for (const row of reveal.rows) cancelAnimation(row);
    // Stops a list still rolling, so that what fades out holds still.
    const y = scrollY.get();
    if (y > 0) list.current?.scrollToOffset({ offset: y, animated: false });

    const seen = whole.get();
    if (seen === 0) {
      swap();
      return;
    }
    whole.set(
      withTiming(0, { ...OUT, duration: OUT.duration * seen }, (done) => {
        'worklet';
        if (done) scheduleOnRN(swap);
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, large]);

  // The new cards are in the list but can't be seen yet: move to where the skeleton is.
  useLayoutEffect(() => {
    if (!shown.id) return;
    list.current?.scrollToOffset({ offset: shown.at, animated: false });
    const late = setTimeout(() => {
      for (let i = 0; i < shown.to - shown.from; i++) onReady(shown.id, i);
    }, PATIENCE);
    return () => clearTimeout(late);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  return {
    shown,
    layout: shownLayout,
    skeleton: reducedMotion ? null : skeleton,
    /** The new contents are in the list and still fading in. */
    arrives: skeleton?.id === shown.id,
    reveal,
    onReady,
  };
}
