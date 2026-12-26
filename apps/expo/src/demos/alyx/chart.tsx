import { Canvas, Circle, DashPathEffect, LinearGradient, Path, Skia, vec } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';

import { DAYS } from './data';
import { ax, clamp, mix, smooth, type Theme } from './theme';

const HEIGHT = 247;
const TOP = 17;
const FLOOR = 215;
const POINTS = [0, 1, 2, 3, 4, 5, 6];

/**
 * The week. With nothing to show the line floats across the middle; the
 * first drink gives it a scale, so the empty days drop to the floor, the
 * axis comes in at the right and everything squeezes up to make room for it.
 */
export function Chart({ values, width, theme }: { values: number[]; width: number; theme: Theme }) {
  const peak = Math.max(...values);
  const max = Math.max(200, Math.ceil(peak / 200) * 200);

  const from = useSharedValue(values.map((v) => v / max));
  const to = useSharedValue(values.map((v) => v / max));
  const t = useSharedValue(1);
  const scaled = useSharedValue(peak > 0 ? 1 : 0);
  const key = values.join();

  useEffect(() => {
    const k = t.get();
    from.set(from.get().map((v, i) => mix(v, to.get()[i], k)));
    to.set(values.map((v) => v / max));
    t.set(0);
    t.set(withSpring(1, smooth(620, 0.12)));
    scaled.set(withSpring(peak > 0 ? 1 : 0, smooth(620, 0.12)));
    // `key` stands in for the array, which is new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const xs = useDerivedValue(() => {
    const right = mix(width - 16, width - 60, scaled.get());
    return POINTS.map((i) => 16 + ((right - 16) * i) / 6);
  });
  const ys = useDerivedValue(() =>
    POINTS.map((i) => {
      const v = mix(from.get()[i], to.get()[i], t.get());
      return mix(116, FLOOR - v * (FLOOR - TOP), scaled.get());
    }),
  );
  const line = useDerivedValue(() => {
    const b = Skia.PathBuilder.Make();
    xs.get().forEach((x, i) => (i === 0 ? b.moveTo(x, ys.get()[i]) : b.lineTo(x, ys.get()[i])));
    return b.build();
  });
  const grid = useAnimatedStyle(() => ({ opacity: clamp(scaled.get() * 1.5 - 0.4, 0, 1) }));

  return (
    <View style={[styles.card, { width }]} accessible accessibilityLabel={`Weekly intake, today ${values[6]} milligrams`}>
      <Animated.View style={[StyleSheet.absoluteFill, grid]}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.tick, { top: TOP + ((FLOOR - TOP) * i) / 2 - 8 }]}>
            <View style={styles.rule} />
            <Text style={styles.tickText}>{(max * (2 - i)) / 2} mg</Text>
          </View>
        ))}
      </Animated.View>
      {DAYS.map((d, i) => (
        <DayLabel key={d} index={i} xs={xs}>
          {d}
        </DayLabel>
      ))}
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        <Path path={line} style="stroke" strokeWidth={3} strokeCap="round" strokeJoin="round" color={theme.main}>
          <DashPathEffect intervals={[6.5, 7]} />
        </Path>
        {POINTS.map((i) => (
          <Point key={i} index={i} xs={xs} ys={ys} theme={theme} />
        ))}
      </Canvas>
    </View>
  );
}

type Series = SharedValue<number[]>;

function Point({ index, xs, ys, theme }: { index: number; xs: Series; ys: Series; theme: Theme }) {
  const c = useDerivedValue(() => vec(xs.get()[index], ys.get()[index]));
  const start = useDerivedValue(() => vec(xs.get()[index], ys.get()[index] - 6));
  const end = useDerivedValue(() => vec(xs.get()[index], ys.get()[index] + 6));
  return (
    <Circle c={c} r={6.3}>
      <LinearGradient start={start} end={end} colors={[theme.hot[0], theme.main]} />
    </Circle>
  );
}

function DayLabel({ index, xs, children }: { index: number; xs: Series; children: string }) {
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: (xs.get()[index] + xs.get()[index + 1]) / 2 - 24 }] }));
  const edge = useAnimatedStyle(() => ({ transform: [{ translateX: xs.get()[index] }] }));
  return (
    <>
      <Animated.View style={[styles.notch, edge]} />
      <Animated.Text style={[styles.day, style]}>{children}</Animated.Text>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    height: HEIGHT,
    borderRadius: 26,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: 'rgba(252,251,254,0.62)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  tick: { position: 'absolute', left: 16, right: 0, height: 16, flexDirection: 'row', alignItems: 'center' },
  rule: { flex: 1, marginRight: 60, height: 1, backgroundColor: 'rgba(120,118,130,0.22)' },
  tickText: { position: 'absolute', right: 8, width: 47, color: ax.soft, fontSize: 11, fontWeight: '500' },
  day: { position: 'absolute', left: 0, top: 219, width: 48, textAlign: 'center', color: ax.soft, fontSize: 11, fontWeight: '500', letterSpacing: 0.2 },
  notch: { position: 'absolute', left: 0, top: 215, width: 1, height: 16, backgroundColor: 'rgba(120,118,130,0.16)' },
});
