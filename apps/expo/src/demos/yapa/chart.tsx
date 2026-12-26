import { Canvas, Circle, DashPathEffect, Line, LinearGradient, Path, Skia, vec } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut, interpolateColor, useAnimatedStyle, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { dollars, SAMPLES, TICKS, type Period, type Series } from './data';
import { colors, SWAP } from './theme';

/** Measured from the top of the canvas, which starts part-way down the panel. */
export const CHART_HEIGHT = 230;
const TOP = 7;
const FLOOR = 188;

type Props = {
  series: Series;
  period: Period;
  width: number;
  /** False while the page is out of sight: a new line is then simply there. */
  live: boolean;
  onScrub: (day: number | null) => void;
};

/**
 * One line for every card. It is always the same number of points, so going
 * to another card, finish or period is each point moving to its new height
 * while the colour goes from one to the other, all on the UI thread.
 */
export function Chart({ series, period, width, live, onScrub }: Props) {
  const from = useSharedValue(series.line);
  const to = useSharedValue(series.line);
  const t = useSharedValue(1);
  const up = useSharedValue(series.change >= 0 ? 1 : 0);
  const wasUp = useSharedValue(series.change >= 0 ? 1 : 0);
  const middle = (series.middle - series.low) / (series.high - series.low);
  const level = useSharedValue(middle);
  const day = useSharedValue(-1);
  const count = series.days.length;

  useEffect(() => {
    const now = t.get();
    const next = series.change >= 0 ? 1 : 0;
    from.set(from.get().map((v, i) => v + (to.get()[i] - v) * now));
    wasUp.set(wasUp.get() + (up.get() - wasUp.get()) * now);
    to.set(series.line);
    up.set(next);
    t.set(live ? 0 : 1);
    if (live) t.set(withTiming(1, SWAP));
    level.set(live ? withTiming(middle, SWAP) : middle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [series]);

  const heights = useDerivedValue(() => {
    const a = from.get();
    const b = to.get();
    const k = t.get();
    return a.map((v, i) => FLOOR - (v + (b[i] - v) * k) * (FLOOR - TOP));
  });
  const line = useDerivedValue(() => {
    const b = Skia.PathBuilder.Make();
    const ys = heights.get();
    for (let i = 0; i < ys.length; i++) {
      const x = (i / (ys.length - 1)) * width;
      if (i === 0) b.moveTo(x, ys[i]);
      else b.lineTo(x, ys[i]);
    }
    return b.build();
  });
  const fill = useDerivedValue(() => {
    const b = Skia.PathBuilder.Make();
    const ys = heights.get();
    b.moveTo(0, CHART_HEIGHT);
    for (let i = 0; i < ys.length; i++) b.lineTo((i / (ys.length - 1)) * width, ys[i]);
    b.lineTo(width, CHART_HEIGHT);
    b.close();
    return b.build();
  });
  const mood = useDerivedValue(() => wasUp.get() + (up.get() - wasUp.get()) * t.get());
  const ink = useDerivedValue(() => interpolateColor(mood.get(), [0, 1], ['rgb(220,31,82)', 'rgb(44,206,84)']));
  const shade = useDerivedValue(() => [
    interpolateColor(mood.get(), [0, 1], ['rgba(220,31,82,0.21)', 'rgba(44,206,84,0.21)']),
    interpolateColor(mood.get(), [0, 1], ['rgba(220,31,82,0.02)', 'rgba(44,206,84,0.02)']),
  ]);
  const meanY = useDerivedValue(() => FLOOR - level.get() * (FLOOR - TOP));
  const meanFrom = useDerivedValue(() => vec(0, meanY.get()));
  const meanTo = useDerivedValue(() => vec(width, meanY.get()));

  // The finger: a rule and a dot that stand on the nearest day.
  const point = useDerivedValue(() => {
    const d = Math.max(0, day.get());
    const x = (d / (count - 1)) * width;
    const y = heights.get()[Math.round((d / (count - 1)) * (SAMPLES - 1))] ?? 0;
    return vec(Math.min(width - 6, Math.max(6, x)), y);
  });
  const ruleTop = useDerivedValue(() => vec(point.get().x, 0));
  const ruleEnd = useDerivedValue(() => vec(point.get().x, FLOOR + 14));
  const touched = useDerivedValue(() => (day.get() < 0 ? 0 : 1));

  const scrub = Gesture.Pan()
    .activeOffsetX([-6, 6])
    .failOffsetY([-10, 10])
    .onUpdate((e) => {
      const d = Math.min(count - 1, Math.max(0, Math.round((e.x / width) * (count - 1))));
      if (d === day.get()) return;
      day.set(d);
      scheduleOnRN(onScrub, d);
    })
    .onFinalize(() => {
      if (day.get() < 0) return;
      day.set(-1);
      scheduleOnRN(onScrub, null);
    });

  const mean = useAnimatedStyle(() => ({ transform: [{ translateY: meanY.get() - 22 }], opacity: withTiming(day.get() < 0 ? 1 : 0, { duration: 150 }) }));

  return (
    <GestureDetector gesture={scrub}>
      <View style={{ width, height: CHART_HEIGHT + 3 }} accessible accessibilityLabel={`Price chart, ${period}, from ${dollars(series.low)} to ${dollars(series.high)}`}>
        <Canvas style={{ width, height: CHART_HEIGHT }} pointerEvents="none">
          <Path path={fill}>
            <LinearGradient start={vec(0, TOP)} end={vec(0, CHART_HEIGHT)} colors={shade} />
          </Path>
          <Line p1={meanFrom} p2={meanTo} color="rgba(70,60,90,0.24)" strokeWidth={1}>
            <DashPathEffect intervals={[3, 3]} />
          </Line>
          <Line p1={ruleTop} p2={ruleEnd} color="rgba(70,60,90,0.4)" strokeWidth={1} opacity={touched} />
          <Path path={line} style="stroke" strokeWidth={2.4} strokeJoin="round" strokeCap="round" color={ink} />
          <Circle c={point} r={6} color="#fff" opacity={touched} />
          <Circle c={point} r={4} color={ink} opacity={touched} />
        </Canvas>
        <Animated.View style={[styles.mean, mean]} pointerEvents="none">
          <Animated.Text key={dollars(series.middle)} entering={FadeIn.duration(300)} exiting={FadeOut.duration(300)} style={[styles.tick, styles.meanText]}>
            {dollars(series.middle)}
          </Animated.Text>
        </Animated.View>
        {TICKS[period].map((label, i) => (
          <Animated.View key={`${period}${label}`} entering={FadeIn.duration(300)} exiting={FadeOut.duration(200)} pointerEvents="none" style={[styles.label, PLACES[i]]}>
            <View style={styles.notch} />
            <Text style={styles.tick}>{label}</Text>
          </Animated.View>
        ))}
      </View>
    </GestureDetector>
  );
}

const PLACES = [
  { left: 16, alignItems: 'flex-start' },
  { left: 0, right: 0, alignItems: 'center' },
  { right: 16, alignItems: 'flex-end' },
] as const;

const styles = StyleSheet.create({
  mean: { position: 'absolute', right: 16, top: 0, height: 16, width: 80 },
  meanText: { position: 'absolute', right: 0 },
  label: { position: 'absolute', top: FLOOR + 9 },
  notch: { width: 1, height: 5, backgroundColor: colors.line, marginBottom: 2 },
  tick: { fontSize: 12, lineHeight: 15, color: colors.faint, fontVariant: ['tabular-nums'] },
});
