import { useRef, useState } from 'react';
import { useAnimatedReaction, useDerivedValue, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { clamp, PUSH } from './theme';

/** A day's sheet and its place in the row. The one on screen is where `track` is. */
export type Card = { turn: number; day: number };

/** Sheets kept ready either side, so that quick swipes never get to one that isn't there. */
const READY = 2;
/** From one day's sheet to the next. */
export const GAP = 16;

const around = ({ turn, day }: Card): Card[] => Array.from({ length: READY * 2 + 1 }, (_, i) => ({ turn: turn + i - READY, day: day + i - READY }));

type Options = {
  width: number;
  pull: SharedValue<number>;
  setDay: (day: number) => void;
  /** A swipe went from one day to the next, as opposed to a tap on one. */
  onSwiped: (day: number, before: number) => void;
  /** The row has come to rest. */
  onRest: () => void;
};

/**
 * The row of days. A swipe takes it along and moves one day at a time; a tap
 * on a day further off brings that one in from the side as the next in the
 * row. The day changes as a sheet crosses the middle, not when it has landed.
 */
export function useDays({ width, pull, setDay, onSwiped, onRest }: Options) {
  const page = width + GAP;
  const track = useSharedValue(0);
  /** The sheet it is on or on its way to, so that quick swipes add up. */
  const goal = useSharedValue(0);
  const from = useSharedValue(0);
  const held = useSharedValue(false);
  /** How far the sheets on the move are scrolled. At rest that is `pull`, which belongs to the one on screen. */
  const scrolls = useSharedValue<Record<number, number>>({});

  const [cards, setCards] = useState(() => around({ turn: 0, day: 0 }));
  const [turn, setTurn] = useState(0);
  // The same, for taps and swipes that come before the next render.
  const row = useRef(cards);
  const last = useRef<Card>({ turn: 0, day: 0 });
  /** On the way to a day that was tapped, the ones passed don't count. */
  const tapped = useRef(false);

  const lay = (next: Card[]) => {
    row.current = next;
    setCards(next);
  };
  const show = (card: Card) => {
    last.current = card;
    setTurn(card.turn);
    setDay(card.day);
  };

  const cross = (to: number) => {
    if (tapped.current || to === last.current.turn) return;
    const before = last.current;
    const card = row.current.find((c) => c.turn === to) ?? { turn: to, day: before.day + to - before.turn };
    show(card);
    const kept = row.current.filter((c) => Math.abs(c.turn - to) <= READY + 1);
    lay([...kept, ...around(card).filter((c) => !kept.some((k) => k.turn === c.turn))].sort((a, b) => a.turn - b.turn));
    onSwiped(card.day, before.day);
  };
  const rest = (at: number) => {
    // News of a landing that a tap has overtaken: the row is about to leave again.
    if (tapped.current && at !== last.current.turn) return;
    tapped.current = false;
    cross(at);
    const next = around(last.current);
    const same = next.length === row.current.length && next.every((c, i) => c.turn === row.current[i].turn && c.day === row.current[i].day);
    if (!same) lay(next);
    onRest();
  };
  /** Taken hold of on the way to a tapped day: from here the days either side are that day's own. */
  const grabbed = () => {
    if (tapped.current) lay(around(last.current));
    tapped.current = false;
  };

  /** Leaves its scroll with the sheet that is about to move off. */
  const leave = () => {
    'worklet';
    const y = pull.get();
    if (y >= 0) return;
    scrolls.set({ ...scrolls.get(), [goal.get()]: y });
    pull.set(0);
  };
  /** Gives it back, if the sheet on screen is one that had been scrolled. */
  const settle = () => {
    'worklet';
    const { [goal.get()]: y, ...others } = scrolls.get();
    if (y === undefined || pull.get() > 1) return;
    pull.set(y);
    scrolls.set(others);
  };

  const push = (to: number) => {
    'worklet';
    leave();
    goal.set(to);
    track.set(withSpring(to, PUSH));
  };
  const pick = (day: number) => {
    const before = last.current;
    if (day === before.day) return;
    const way = day > before.day ? 1 : -1;
    const to = before.turn + way;
    tapped.current = true;
    show({ turn: to, day });
    const kept = row.current.filter((c) => (to - c.turn) * way > 0 && Math.abs(to - c.turn) <= READY);
    const ahead = Array.from({ length: READY + 1 }, (_, i) => ({ turn: to + i * way, day: day + i * way }));
    lay([...kept, ...ahead].sort((a, b) => a.turn - b.turn));
    // One frame later, so the new sheet is there when the row moves.
    requestAnimationFrame(() => scheduleOnUI(push, to));
  };

  useAnimatedReaction(
    () => Math.round(track.get()),
    (to, before) => {
      if (before !== null && to !== before) scheduleOnRN(cross, to);
    },
  );
  const landed = useDerivedValue(() => !held.get() && Math.abs(track.get() - goal.get()) * page < GAP / 2);
  useAnimatedReaction(
    () => landed.get(),
    (now, before) => {
      if (!now || before === null || before) return;
      settle();
      scrolls.set({});
      scheduleOnRN(rest, goal.get());
    },
  );

  /** The three parts of a swipe, for the gesture that has decided to be one. */
  const swipe = {
    grab: () => {
      'worklet';
      leave();
      held.set(true);
      from.set(track.get());
      scheduleOnRN(grabbed);
    },
    move: (x: number) => {
      'worklet';
      track.set(from.get() - x / page);
    },
    drop: (velocity: number) => {
      'worklet';
      const home = goal.get();
      const to = clamp(Math.round(track.get() - (velocity * 0.22) / page), home - 1, home + 1);
      goal.set(to);
      held.set(false);
      track.set(withSpring(to, { ...PUSH, velocity: -velocity / page }));
    },
  };

  return { cards, turn, track, scrolls, last, pick, swipe, settle };
}
