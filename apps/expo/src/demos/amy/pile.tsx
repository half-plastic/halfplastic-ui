import { Atlas, Canvas, Skia, useRectBuffer, useRSXformBuffer, usePictureAsTexture } from '@shopify/react-native-skia';
import { useEffect, useMemo, useRef } from 'react';
import { PixelRatio, StyleSheet, useWindowDimensions } from 'react-native';
import { GestureStateManager, usePanGesture } from 'react-native-gesture-handler';
import {
  SensorType,
  useAnimatedReaction,
  useAnimatedSensor,
  useDerivedValue,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import * as Haptics from '@/utils/haptics';
import { FOODS, SHOWER } from './foods';
import { advance, bodyAt, drop, GRAVITY, makeWorld, MOST, type World } from './physics';

/** The size the emoji are set at, and the square each gets in the sprite sheet. */
const GLYPH = 34;
const CELL = 48;
const COLUMNS = 8;
const DENSITY = Math.min(3, PixelRatio.get());
/** How near an emoji a finger has to land to pick it up. */
const REACH = 26;
/** A first landing at least this fast is felt, and no more often than this (in ms). */
const HARD = 900;
const HUSH = 450;
/** iOS says which way things fall, Android which way they are held up. */
const DOWN = process.env.EXPO_OS === 'android' ? -1 : 1;
const G = 9.81;
/** How much of the real sideways pull is used. All of it sends the pile off at the slightest tilt. */
const EASE = 0.6;

/** Sideways gravity for a sensor reading: none upright, the most with the phone on its side. */
function leaning(x: number) {
  'worklet';
  return (Math.max(-G, Math.min(G, x * DOWN)) / G) * GRAVITY * EASE;
}

const landed = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);

/** The ledge the emoji land on: the bar's top edge or the card's, wherever they have got to. */
export type Ledge = {
  /** Its height on the screen right now. */
  y: SharedValue<number>;
  left: SharedValue<number>;
};

export type Pile = {
  /** Kind, x, y and angle of each emoji, one after another. */
  poses: SharedValue<number[]>;
  /** One more emoji, anywhere or at `along` (0 to 1) across the bar. */
  drop: (kind?: number, along?: number) => void;
  gesture: ReturnType<typeof usePanGesture>;
};

/** The world, its clock (which only runs while something moves), the tilt of the phone and the finger. */
export function usePile(ledge: Ledge, onTilt?: () => void): Pile {
  const { width, height } = useWindowDimensions();
  const world = useSharedValue<World | null>(null);
  const poses = useSharedValue<number[]>([]);
  const running = useSharedValue(false);
  const alive = useSharedValue(true);
  const felt = useSharedValue(0);
  const { sensor } = useAnimatedSensor(SensorType.GRAVITY);
  /** The tilt the pile last fell asleep at. */
  const sleptAt = useSharedValue(0);

  const draw = (w: World) => {
    'worklet';
    const k = w.owed * 120;
    const next: number[] = [];
    for (const b of w.bodies) {
      next.push(b.kind, b.lastX + (b.x - b.lastX) * k, b.lastY + (b.y - b.lastY) * k, b.lastAngle + (b.angle - b.lastAngle) * k);
    }
    poses.set(next);
  };

  const wake = () => {
    'worklet';
    const w = world.get();
    if (w) w.still = 0;
    if (running.get() || !w || !w.bodies.length) return;
    running.set(true);
    let before = -1;
    const step = (now: number) => {
      if (!alive.get()) {
        running.set(false);
        return;
      }
      const dt = before < 0 ? 1 / 120 : Math.min(0.05, Math.max(0.001, (now - before) / 1000));
      before = now;
      w.tilt = leaning(sensor.get().x);
      w.left = ledge.left.get();
      w.right = width - w.left;
      const { awake, hardest } = advance(w, dt, ledge.y.get());
      if (hardest > HARD && now - felt.get() > HUSH) {
        felt.set(now);
        scheduleOnRN(landed);
      }
      draw(w);
      if (awake) requestAnimationFrame(step);
      else {
        sleptAt.set(w.tilt);
        running.set(false);
      }
    };
    requestAnimationFrame(step);
  };

  useEffect(() => {
    scheduleOnUI(() => {
      'worklet';
      alive.set(true);
      const w = makeWorld(width, height);
      w.ledge = ledge.y.get();
      world.set(w);
      poses.set([]);
    });
    return () => alive.set(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height]);

  // Asleep, it only has to notice the phone being tilted or the ledge moving. The sensor is read
  // right here, not in a helper: Reanimated only watches the values it can see in the reaction.
  useAnimatedReaction(
    () => Math.abs(leaning(sensor.get().x) - sleptAt.get()) > GRAVITY * 0.012,
    (tilted, before) => {
      if (tilted && !before) wake();
    },
  );
  useAnimatedReaction(
    () => ledge.y.get(),
    (y, before) => {
      if (before !== null && y !== before) wake();
    },
  );

  // Far enough to have been meant.
  useAnimatedReaction(
    () => Math.abs(sensor.get().x) > G * 0.2,
    (tilted, before) => {
      if (tilted && before === false && onTilt && poses.get().length) scheduleOnRN(onTilt);
    },
  );

  /** Dealt like a shuffled pack, so the same food doesn't come three times running. */
  const pack = useRef<number[]>([]);
  const deal = () => {
    if (!pack.current.length) {
      pack.current = Array.from({ length: SHOWER }, (_, i) => i).sort(() => Math.random() - 0.5);
    }
    return pack.current.pop() ?? 0;
  };

  const add = (kind = deal(), along = Math.random()) => {
    const x = 62 + along * (width - 124);
    const drift = (Math.random() - 0.5) * 36;
    const spin = (Math.random() - 0.5) * 5;
    const angle = (Math.random() - 0.5) * 1.6;
    const round = !!FOODS[kind].round;
    scheduleOnUI(() => {
      'worklet';
      const w = world.get();
      if (!w) return;
      drop(w, kind, round, x, drift, spin, angle);
      wake();
    });
  };

  const finger = useSharedValue(-1);
  const gesture = usePanGesture({
    manualActivation: true,
    onTouchesDown: (e) => {
      'worklet';
      if (finger.get() >= 0) return;
      const w = world.get();
      const t = e.changedTouches[0];
      if (!w || !t) return;
      const id = bodyAt(w, t.x, t.y, REACH);
      if (id < 0) {
        GestureStateManager.fail(e.handlerTag);
        return;
      }
      finger.set(t.id);
      w.held = id;
      w.holdX = t.x;
      w.holdY = t.y;
      GestureStateManager.activate(e.handlerTag);
      wake();
    },
    onTouchesMove: (e) => {
      'worklet';
      const w = world.get();
      const t = e.changedTouches.find((touch) => touch.id === finger.get());
      if (!w || !t) return;
      w.holdX = t.x;
      w.holdY = t.y;
      wake();
    },
    onTouchesUp: (e) => {
      'worklet';
      if (e.changedTouches.some((touch) => touch.id === finger.get())) GestureStateManager.deactivate(e.handlerTag);
    },
    onFinalize: () => {
      'worklet';
      if (finger.get() < 0) return;
      finger.set(-1);
      const w = world.get();
      if (w) w.held = -1;
      wake();
    },
  });

  return { poses, drop: add, gesture };
}

/** Every food set once as text into one picture, so forty of them are a single draw. */
function sheetOfFood() {
  const recorder = Skia.PictureRecorder();
  const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, SHEET.width, SHEET.height));
  canvas.scale(DENSITY, DENSITY);
  FOODS.forEach(({ emoji }, i) => {
    const p = Skia.ParagraphBuilder.Make({})
      .pushStyle({ fontSize: GLYPH, fontFamilies: ['Apple Color Emoji', 'Noto Color Emoji'] })
      .addText(emoji)
      .pop()
      .build();
    p.layout(200);
    const x = (i % COLUMNS) * CELL + (CELL - p.getLongestLine()) / 2;
    const y = Math.floor(i / COLUMNS) * CELL + (CELL - p.getHeight()) / 2;
    p.paint(canvas, x, y);
  });
  return recorder.finishRecordingAsPicture();
}
const SHEET = {
  width: COLUMNS * CELL * DENSITY,
  height: Math.ceil(FOODS.length / COLUMNS) * CELL * DENSITY,
};

export function PileView({ pile }: { pile: Pile }) {
  const { poses } = pile;
  const picture = useMemo(() => sheetOfFood(), []);
  const sheet = usePictureAsTexture(picture, SHEET);
  const side = CELL * DENSITY;

  const sprites = useRectBuffer(MOST, (rect, i) => {
    'worklet';
    const kind = poses.get()[i * 4] ?? 0;
    rect.setXYWH((kind % COLUMNS) * side, Math.floor(kind / COLUMNS) * side, side, side);
  });
  const transforms = useRSXformBuffer(MOST, (form, i) => {
    'worklet';
    const p = poses.get();
    const at = i * 4;
    if (at >= p.length) {
      form.set(0, 0, -200, -200);
      return;
    }
    const cos = Math.cos(p[at + 3]) / DENSITY;
    const sin = Math.sin(p[at + 3]) / DENSITY;
    const half = side / 2;
    form.set(cos, sin, p[at + 1] - cos * half + sin * half, p[at + 2] - sin * half - cos * half);
  });
  const any = useDerivedValue(() => (poses.get().length ? 1 : 0));

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Atlas image={sheet} sprites={sprites} transforms={transforms} opacity={any} />
    </Canvas>
  );
}
