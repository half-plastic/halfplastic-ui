import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
  Easing,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { tap } from './bits';
import { SleepyMoon } from './characters';
import { RollText } from './roll-text';
import { ax, smooth } from './theme';

/** A quarter of an hour on the ruler, and the marks within it. */
const STEP = 123.5;
const MARK = STEP / 8;
const TIMES = Array.from({ length: 29 }, (_, i) => 20 * 60 + i * 15);

export function timeLabel(minutes: number) {
  const m = minutes % 1440;
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

/** Bedtime, on a ruler. It arrives as a band across the screen, spins to the hour and gathers itself into a card. */
export function StepBedtime({ minutes, onMinutes, width }: { minutes: number; onMinutes: (m: number) => void; width: number }) {
  const scroller = useAnimatedRef<Animated.ScrollView>();
  const [start] = useState(() => TIMES.indexOf(minutes));
  const x = useSharedValue((start - 3) * STEP);
  const spin = useSharedValue((start - 3) * STEP);
  const spinning = useSharedValue(true);
  const card = useSharedValue(0);
  const bob = useSharedValue(0);

  useEffect(() => {
    card.set(withDelay(330, withSpring(1, smooth(520))));
    spin.set(
      withDelay(
        120,
        withSpring(start * STEP, smooth(900), () => {
          spinning.set(false);
        }),
      ),
    );
    bob.set(withRepeat(withTiming(1, { duration: 1900, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [bob, card, spin, spinning, start]);

  useAnimatedReaction(
    () => (spinning.get() ? spin.get() : null),
    (v) => {
      if (v !== null) scrollTo(scroller, v, 0, false);
    },
  );
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      x.set(e.contentOffset.x);
    },
    onBeginDrag: () => {
      spinning.set(false);
    },
  });

  const pick = (i: number) => {
    const m = TIMES[Math.min(TIMES.length - 1, Math.max(0, i))];
    tap();
    onMinutes(m);
  };
  useAnimatedReaction(
    () => Math.round(x.get() / STEP),
    (i, was) => {
      if (was !== null && i !== was && !spinning.get()) scheduleOnRN(pick, i);
    },
  );

  const frame = useAnimatedStyle(() => {
    const k = card.get();
    return {
      left: 15 * k,
      right: 15 * k,
      borderRadius: Math.max(0, 26 * k),
      backgroundColor: interpolateColor(k, [0, 1], ['rgba(238,246,245,0.95)', 'rgba(229,227,231,0.92)']),
    };
  });
  const moon = useAnimatedStyle(() => ({ transform: [{ translateY: -3 * bob.get() }, { rotate: `${-4 + 8 * bob.get()}deg` }] }));
  const pad = (width - STEP) / 2;

  return (
    <View style={styles.root}>
      <View style={styles.time} accessible accessibilityLabel={`${timeLabel(minutes)}, typical bed time`}>
        <Animated.View style={[styles.moon, moon]}>
          <SleepyMoon size={33} />
        </Animated.View>
        <RollText width={260} height={48} size={34.5} color={ax.ink}>
          {timeLabel(minutes)}
        </RollText>
        <Text style={styles.caption}>typical bed time</Text>
      </View>

      <Animated.View style={[styles.card, frame]}>
        {/* The ruler keeps to the screen while the card closes in around it. */}
        <View style={[styles.ruler, { width, marginLeft: -width / 2 }]}>
          <Animated.ScrollView
            ref={scroller}
            horizontal
            onScroll={onScroll}
            scrollEventThrottle={16}
            snapToInterval={STEP}
            decelerationRate="fast"
            showsHorizontalScrollIndicator={false}
            contentOffset={{ x: (start - 3) * STEP, y: 0 }}
            contentContainerStyle={{ paddingHorizontal: pad }}>
            {TIMES.map((t, i) => (
              <Quarter key={t} index={i} label={timeLabel(t)} x={x} />
            ))}
          </Animated.ScrollView>
        </View>
      </Animated.View>
    </View>
  );
}

function Quarter({ index, label, x }: { index: number; label: string; x: SharedValue<number> }) {
  const text = useAnimatedStyle(() => {
    const d = Math.min(1, Math.abs(x.get() / STEP - index) * 1.6);
    return { color: interpolateColor(d, [0, 1], [ax.ink, ax.soft]), transform: [{ translateY: -4.5 * (1 - d) }, { scale: interpolate(d, [0, 1], [1.12, 1]) }] };
  });
  const line = useAnimatedStyle(() => {
    const d = Math.min(1, Math.abs(x.get() / STEP - index) * 1.6);
    return {
      backgroundColor: interpolateColor(d, [0, 1], [ax.ink, '#A3A2A8']),
      transform: [{ scaleY: interpolate(d, [0, 1], [1.52, 1]) }, { scaleX: interpolate(d, [0, 1], [1.1, 0.8]) }],
    };
  });
  return (
    <View style={styles.quarter}>
      {[STEP / 2 - 3 * MARK, STEP / 2 + 3 * MARK, STEP].map((at) => (
        <View key={at} style={[styles.mark, { left: at - 0.5 }]} />
      ))}
      <Animated.Text style={[styles.label, text]}>{label}</Animated.Text>
      <Animated.View style={[styles.line, line]} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  time: { position: 'absolute', left: 0, right: 0, top: 93, alignItems: 'center' },
  moon: { position: 'absolute', top: -19, left: '50%', marginLeft: 57 },
  caption: { color: ax.soft, fontSize: 16, fontWeight: '500', letterSpacing: -0.2, marginTop: 1 },
  card: {
    position: 'absolute',
    top: 253,
    height: 122,
    borderCurve: 'continuous',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  ruler: { position: 'absolute', left: '50%', top: 0, bottom: 0 },
  quarter: { width: STEP, height: 120, alignItems: 'center' },
  label: { position: 'absolute', top: 36, fontSize: 15.5, fontWeight: '600', letterSpacing: -0.1 },
  mark: { position: 'absolute', top: 57, width: 1, height: 7.5, backgroundColor: '#ABAAB0' },
  line: { position: 'absolute', top: 70, width: 2, height: 16, borderRadius: 1 },
});
