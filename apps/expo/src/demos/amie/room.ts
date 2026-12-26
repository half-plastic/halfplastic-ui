import { useEffect, useState } from 'react';
import { GestureStateManager, usePanGesture } from 'react-native-gesture-handler';
import { useReducedMotion, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import * as Haptics from '@/utils/haptics';
import { FIELD, TODOS } from './cards';
import { advance, TICK, type Body, type World } from './physics';
import { metrics } from './theme';

const { card } = metrics;
/** How far outside the box a finger still ticks it, how far it may slide, and how long it may stay. */
const REACH = 11;
const SLOP = 7;
const TAP = 450;
/** A knock against a wall is felt from this speed on, and no more often than this (in ms). */
const HARD = 380;
const HUSH = 220;
/** The cards set off once the screen has slid in, one after the other (in seconds). */
const FIRST = 0.12;
const NEXT = 0.03;

const RADIANS = Math.PI / 180;
const knocked = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);

export type Room = {
  /** Middle and turn of each card, one after another; empty until the room is ready. */
  poses: SharedValue<number[]>;
  /** What lies on top of what. */
  order: SharedValue<number[]>;
  /** Tells the room how wide a card has turned out. */
  measured: (index: number, width: number) => void;
  gesture: ReturnType<typeof usePanGesture>;
};

/** Where the middle of a card's box is on the screen. */
function boxOf(b: Body) {
  'worklet';
  const x = card.padding + card.box / 2 - b.halfWidth;
  const y = metrics.card.box - b.halfHeight;
  return { x: b.x + x * Math.cos(b.turn) - y * Math.sin(b.turn), y: b.y + b.below + x * Math.sin(b.turn) + y * Math.cos(b.turn) };
}

/** The cards, their clock (which only runs while something moves) and the finger. `onTick` gets the card and its box. */
export function useRoom(width: number, floor: number, onTick: (index: number, x: number, y: number) => void): Room {
  const still = useReducedMotion();
  const world = useSharedValue<World | null>(null);
  const poses = useSharedValue<number[]>([]);
  const order = useSharedValue<number[]>(TODOS.map((_, i) => i));
  const running = useSharedValue(false);
  const alive = useSharedValue(true);
  const felt = useSharedValue(0);
  /** The card last thrown: the only one whose knocks are felt. */
  const thrown = useSharedValue(-1);

  const wake = () => {
    'worklet';
    if (running.get() || !world.get()) return;
    running.set(true);
    let before = -1;
    const step = (now: number) => {
      const w = world.get();
      if (!alive.get() || !w) {
        running.set(false);
        return;
      }
      const dt = before < 0 ? TICK : Math.min(0.05, Math.max(0.001, (now - before) / 1000));
      before = now;
      const { awake, hardest } = advance(w, dt);
      if (hardest > HARD && thrown.get() >= 0 && now - felt.get() > HUSH) {
        felt.set(now);
        scheduleOnRN(knocked);
      }
      const k = w.owed / TICK;
      const next: number[] = [];
      for (const b of w.bodies) {
        next.push(b.lastX + (b.x - b.lastX) * k, b.lastY + (b.y + b.below - b.lastY) * k, b.lastTurn + (b.turn + b.twist - b.lastTurn) * k);
      }
      poses.set(next);
      if (awake) requestAnimationFrame(step);
      else running.set(false);
    };
    requestAnimationFrame(step);
  };

  const [widths] = useState(() => new Map<number, number>());
  const fill = () => {
    if (widths.size < TODOS.length) return;
    const across = width / FIELD.width;
    const down = floor / FIELD.height;
    const bodies = TODOS.map((t, i): Body => {
      const place = { x: t.x * across, y: t.y * down, turn: t.turn * RADIANS };
      const below = still ? 0 : floor + 220 - place.y;
      const twist = still ? 0 : (i % 2 ? 1 : -1) * (0.7 + (i % 5) * 0.2);
      return {
        ...place,
        vx: t.vx,
        vy: t.vy,
        spin: t.spin * RADIANS,
        lastX: place.x,
        lastY: place.y + below,
        lastTurn: place.turn + twist,
        halfWidth: (widths.get(i) ?? 0) / 2,
        halfHeight: card.height / 2,
        // The top ones leave first, so they don't fly through the others.
        wait: FIRST + NEXT * ((t.y / FIELD.height) * TODOS.length),
        below,
        twist,
      };
    });
    scheduleOnUI(() => {
      'worklet';
      alive.set(true);
      world.set({ bodies, width, floor, radius: card.radius, owed: 0, held: -1, gripX: 0, gripY: 0, holdX: 0, holdY: 0 });
      wake();
    });
  };
  useEffect(() => {
    fill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, floor]);
  useEffect(() => {
    alive.set(true);
    return () => alive.set(false);
  }, [alive]);

  const finger = useSharedValue(-1);
  /** The card whose box the finger went down on, while it may still be a tap. */
  const pressed = useSharedValue({ index: -1, x: 0, y: 0, at: 0 });

  const grab = (index: number, x: number, y: number) => {
    'worklet';
    const w = world.get();
    if (!w) return;
    const b = w.bodies[index];
    // Caught on its way in, it stays where it was caught.
    b.y += b.below;
    b.turn += b.twist;
    b.below = 0;
    b.twist = 0;
    b.wait = 0;
    const dx = x - b.x;
    const dy = y - b.y;
    w.gripX = dx * Math.cos(b.turn) + dy * Math.sin(b.turn);
    w.gripY = dy * Math.cos(b.turn) - dx * Math.sin(b.turn);
    w.holdX = x;
    w.holdY = y;
    w.held = index;
    thrown.set(index);
    const all = order.get();
    const top = Math.max(...all);
    if (all[index] !== top) order.set(all.map((z, i) => (i === index ? top + 1 : z)));
    wake();
  };

  const gesture = usePanGesture({
    manualActivation: true,
    onTouchesDown: (e) => {
      'worklet';
      if (finger.get() >= 0) return;
      const w = world.get();
      const t = e.changedTouches[0];
      if (!w || !t) return;
      const all = order.get();
      let index = -1;
      let onBox = false;
      for (let i = 0; i < w.bodies.length; i++) {
        if (index >= 0 && all[i] < all[index]) continue;
        const b = w.bodies[i];
        const turn = b.turn + b.twist;
        const dx = t.x - b.x;
        const dy = t.y - b.y - b.below;
        const x = dx * Math.cos(turn) + dy * Math.sin(turn);
        const y = dy * Math.cos(turn) - dx * Math.sin(turn);
        if (Math.abs(x) > b.halfWidth || Math.abs(y) > b.halfHeight) continue;
        index = i;
        const middle = card.padding + card.box / 2 - b.halfWidth;
        const reach = card.box / 2 + REACH;
        onBox = Math.abs(x - middle) < reach && Math.abs(y - card.box + b.halfHeight) < reach;
      }
      if (index < 0) {
        GestureStateManager.fail(e.handlerTag);
        return;
      }
      finger.set(t.id);
      if (onBox) pressed.set({ index, x: t.x, y: t.y, at: Date.now() });
      else grab(index, t.x, t.y);
      GestureStateManager.activate(e.handlerTag);
    },
    onTouchesMove: (e) => {
      'worklet';
      const w = world.get();
      const t = e.changedTouches.find((touch) => touch.id === finger.get());
      if (!w || !t) return;
      const p = pressed.get();
      if (p.index >= 0) {
        if (Math.hypot(t.x - p.x, t.y - p.y) < SLOP) return;
        pressed.set({ ...p, index: -1 });
        grab(p.index, t.x, t.y);
      }
      w.holdX = t.x;
      w.holdY = t.y;
      wake();
    },
    onTouchesUp: (e) => {
      'worklet';
      if (!e.changedTouches.some((touch) => touch.id === finger.get())) return;
      const w = world.get();
      const p = pressed.get();
      if (w && p.index >= 0 && Date.now() - p.at < TAP) {
        const at = boxOf(w.bodies[p.index]);
        scheduleOnRN(onTick, p.index, at.x, at.y);
      }
      GestureStateManager.deactivate(e.handlerTag);
    },
    onFinalize: () => {
      'worklet';
      if (finger.get() < 0) return;
      finger.set(-1);
      pressed.set({ index: -1, x: 0, y: 0, at: 0 });
      const w = world.get();
      if (w) w.held = -1;
      wake();
    },
  });

  const measured = (index: number, wide: number) => {
    if (widths.get(index) === wide) return;
    widths.set(index, wide);
    fill();
  };

  return { poses, order, measured, gesture };
}
