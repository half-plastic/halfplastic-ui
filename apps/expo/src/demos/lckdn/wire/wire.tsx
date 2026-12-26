import { Canvas, Group, Image, Path, Skia, useImage, type SkImage, type SkPath } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { useDerivedValue, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnUI } from 'react-native-worklets';

import { advance, makeStrand, PAST_LEFT, PAST_RIGHT, shake, spot, type Strand } from './physics';
import { wr } from './theme';

const THICK = 9.6;
/** How far the strand is drawn on past its simulated ends. */
const TAIL = 260;
/** Length of strand a knot is wound round. */
const KNOT = 26;
/** The size the barb pictures are shown at; the knot is in the middle. */
const BARB_W = 104;
const BARB_H = 72;
/**
 * Where the barbs sit along the strand on a 402-point screen, and which picture
 * each uses. The outer ones are out of sight until the wire is pulled sideways.
 */
const BARBS = [
  { at: -160, picture: 1 },
  { at: -37, picture: 2 },
  { at: 89, picture: 0 },
  { at: 212, picture: 1 },
  { at: 335.5, picture: 2 },
  { at: 459, picture: 0 },
  { at: 582, picture: 1 },
];
/** Room above and below the strand, enough for the furthest pull and the barbs on it. */
export const WIRE_HEIGHT = 420;

export type Wire = {
  strand: SharedValue<Strand | null>;
  path: SharedValue<SkPath>;
  /** x, y and angle of each barb, one after another. */
  poses: SharedValue<number[]>;
  /** Starts the clock if it has stopped. Call it after touching the strand. */
  wake: () => void;
  /** Runs `change` on the strand on the UI thread and wakes it. */
  touch: (change: (s: Strand) => void) => void;
};

/** The strand's state and its clock, which runs on the UI thread and only while something moves. */
export function useWire(width: number, scrollY: SharedValue<number>): Wire {
  const strand = useSharedValue<Strand | null>(null);
  const path = useSharedValue<SkPath>(Skia.Path.Make());
  const poses = useSharedValue<number[]>(BARBS.flatMap(() => [-1000, 0, 0]));
  const running = useSharedValue(false);
  const alive = useSharedValue(true);

  const draw = (s: Strand) => {
    'worklet';
    const { x, y } = s;
    const last = x.length - 1;
    const [startX, startY] = spot(s, -PAST_LEFT - TAIL);
    const [endX, endY] = spot(s, width + PAST_RIGHT + TAIL);
    const b = Skia.PathBuilder.Make();
    b.moveTo(startX, startY);
    for (let i = 0; i < last; i++) b.quadTo(x[i], y[i], (x[i] + x[i + 1]) / 2, (y[i] + y[i + 1]) / 2);
    b.quadTo(x[last], y[last], endX, endY);
    path.set(b.build());

    const next: number[] = [];
    for (let k = 0; k < BARBS.length; k++) {
      const { at } = BARBS[k];
      const px = at < 0 ? at : at > 402 ? at - 402 + width : (at / 402) * width;
      const [cx, cy] = spot(s, px);
      // The knot lies along the stretch of strand it is wound round.
      const [ax, ay] = spot(s, px - KNOT / 2);
      const [bx, by] = spot(s, px + KNOT / 2);
      next.push(cx, cy, Math.atan2(by - ay, bx - ax));
    }
    poses.set(next);
  };

  const wake = () => {
    'worklet';
    if (running.get()) return;
    running.set(true);
    let before = -1;
    let wasAt = scrollY.get();
    const tick = (now: number) => {
      const s = strand.get();
      if (!s || !alive.get()) {
        running.set(false);
        return;
      }
      const dt = before < 0 ? 1 / 120 : Math.min(0.05, Math.max(0.001, (now - before) / 1000));
      before = now;
      const at = scrollY.get();
      shake(s, (wasAt - at) / dt, dt);
      wasAt = at;
      const moving = advance(s, dt);
      draw(s);
      if (moving) requestAnimationFrame(tick);
      else running.set(false);
    };
    requestAnimationFrame(tick);
  };

  useEffect(() => {
    scheduleOnUI(() => {
      'worklet';
      alive.set(true);
      const s = makeStrand(width, WIRE_HEIGHT / 2);
      strand.set(s);
      draw(s);
    });
    return () => alive.set(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width]);

  const touch = (change: (s: Strand) => void) => {
    scheduleOnUI(() => {
      'worklet';
      const s = strand.get();
      if (!s) return;
      change(s);
      wake();
    });
  };

  return { strand, path, poses, wake, touch };
}

function Barb({ index, picture, poses }: { index: number; picture: SkImage; poses: SharedValue<number[]> }) {
  const transform = useDerivedValue(() => {
    const p = poses.get();
    return [{ translateX: p[index * 3] }, { translateY: p[index * 3 + 1] }, { rotate: p[index * 3 + 2] }];
  });
  return (
    <Group transform={transform}>
      <Image image={picture} x={-BARB_W / 2} y={-BARB_H / 2} width={BARB_W} height={BARB_H} fit="fill" />
    </Group>
  );
}

export function WireView({ wire, top }: { wire: Wire; top: number }) {
  const a = useImage(require('@/assets/lckdn-wire/barb-a.webp'));
  const b = useImage(require('@/assets/lckdn-wire/barb-b.webp'));
  const c = useImage(require('@/assets/lckdn-wire/barb-c.webp'));
  const pictures = [a, b, c];

  return (
    <Canvas style={[styles.canvas, { top }]} pointerEvents="none">
      <Path path={wire.path} style="stroke" strokeWidth={THICK} strokeJoin="round" color={wr.ink} />
      {BARBS.map(({ picture }, i) => {
        const image = pictures[picture];
        return image ? <Barb key={i} index={i} picture={image} poses={wire.poses} /> : null;
      })}
    </Canvas>
  );
}

const styles = StyleSheet.create({
  canvas: { position: 'absolute', left: 0, right: 0, height: WIRE_HEIGHT },
});
