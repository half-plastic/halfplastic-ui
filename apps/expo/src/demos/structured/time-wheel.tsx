import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { scrollTo, useAnimatedReaction, useAnimatedRef, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { selectionAsync } from '@/utils/haptics';
import { T } from './bits';
import { clock, span } from './data';
import { clamp, st } from './theme';

const STEP = 15;
const COUNT = (24 * 60) / STEP;
const HEIGHT = 210;
/** The drum: its radius, how far apart its rows are round it, and how much scrolling that is. */
const RADIUS = 80;
const ANGLE = 0.45;
const ROW = RADIUS * ANGLE;
const PILL = 44;

const ROWS = Array.from({ length: COUNT }, (_, i) => i);

/**
 * A drum of quarter hours with the chosen stretch lying over it. Above the
 * pill are the times it could start at, below the ones it could end at. A
 * plain scroll view over it does the scrolling, so it runs on and stops the way
 * every other list does.
 */
export const TimeWheel = memo(function TimeWheel({ width, start, length, onStart }: { width: number; start: number; length: number; onStart: (start: number) => void }) {
  const first = Math.round(start / STEP);
  const at = useSharedValue(first);
  const ref = useAnimatedRef<Animated.ScrollView>();
  const touched = useSharedValue(false);

  const change = (i: number) => {
    onStart(i * STEP);
    selectionAsync();
  };
  useAnimatedReaction(
    () => clamp(Math.round(at.get()), 0, COUNT - 1),
    (i, before) => {
      if (before !== null && i !== before && touched.get()) scheduleOnRN(change, i);
    },
  );
  const onScroll = useAnimatedScrollHandler({
    onBeginDrag: () => {
      touched.set(true);
    },
    onScroll: (e) => {
      if (touched.get()) at.set(e.contentOffset.y / ROW);
    },
    // A fling can come to rest between two rows.
    onMomentumEnd: (e) => {
      const y = Math.round(clamp(e.contentOffset.y / ROW, 0, COUNT - 1)) * ROW;
      if (Math.abs(y - e.contentOffset.y) > 0.5) scrollTo(ref, 0, y, true);
    },
  });

  return (
    <View style={{ width, height: HEIGHT }}>
      <View style={styles.half} pointerEvents="none">
        {ROWS.map((i) => (
          <Row key={i} i={i} at={at} side={-1} text={clock(i * STEP)} width={width} />
        ))}
      </View>
      <View style={styles.half} pointerEvents="none">
        {ROWS.map((i) => (
          <Row key={i} i={i} at={at} side={1} text={clock(i * STEP + length)} width={width} />
        ))}
      </View>
      <View style={[styles.pill, { left: width / 2 - 100 }]} pointerEvents="none">
        <T size={17} weight="semibold" color="#FFFFFF">
          {span(start, length)}
        </T>
      </View>
      <Animated.ScrollView
        ref={ref}
        style={StyleSheet.absoluteFill}
        contentContainerStyle={{ height: HEIGHT + (COUNT - 1) * ROW }}
        contentOffset={{ x: 0, y: first * ROW }}
        onLayout={() => scrollTo(ref, 0, first * ROW, false)}
        onScroll={onScroll}
        scrollEventThrottle={1}
        snapToInterval={ROW}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
        accessibilityRole="adjustable"
        accessibilityLabel="Start time"
        accessibilityValue={{ text: span(start, length) }}
      />
    </View>
  );
});

type RowProps = { i: number; at: SharedValue<number>; side: 1 | -1; text: string; width: number };

const Row = memo(function Row({ i, at, side, text, width }: RowProps) {
  const style = useAnimatedStyle(() => {
    const turn = (i - at.get()) * ANGLE;
    // Only the front of the drum, and only this side of the pill.
    if (turn * side < 0.1 || turn * side > 1.45) return { opacity: 0, transform: [{ translateY: 0 }, { scaleY: 1 }] };
    const flat = Math.cos(turn);
    return { opacity: 0.6 * Math.pow(flat, 1.25), transform: [{ translateY: RADIUS * Math.sin(turn) }, { scaleY: flat }] };
  });
  return (
    <Animated.View style={[styles.row, { width }, style]}>
      <T size={17}>{text}</T>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  half: { ...StyleSheet.absoluteFill },
  row: { position: 'absolute', top: HEIGHT / 2 - 11, height: 22, alignItems: 'center', justifyContent: 'center' },
  pill: {
    position: 'absolute',
    top: (HEIGHT - PILL) / 2,
    width: 200,
    height: PILL,
    borderRadius: PILL / 2,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: st.accent,
  },
});
