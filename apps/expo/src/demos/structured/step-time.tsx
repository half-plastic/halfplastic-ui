import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, ScrollView, usePanGesture, useTapGesture, useCompetingGestures } from 'react-native-gesture-handler';
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { selectionAsync } from '@/utils/haptics';
import { T } from './bits';
import { LENGTHS } from './data';
import { DateRow } from './step-details';
import { clamp, MOVE, st } from './theme';
import { TimeWheel } from './time-wheel';

type Props = {
  width: number;
  foot: number;
  day: number;
  start: number;
  length: number;
  onStart: (start: number) => void;
  onLength: (length: number) => void;
};

/** Step two: when, and for how long. */
export function StepTime({ width, foot, day, start, length, onStart, onLength }: Props) {
  return (
    <ScrollView style={styles.fill} contentContainerStyle={{ paddingBottom: foot }} indicatorStyle="black" alwaysBounceVertical={false}>
      <View style={[styles.card, styles.date]}>
        <DateRow day={day} />
      </View>
      <Heading top={36.4}>Time</Heading>
      <View style={styles.card}>
        <TimeWheel width={width - 32} start={start} length={length} onStart={onStart} />
      </View>
      <Heading top={35.8}>Duration</Heading>
      <View style={[styles.card, styles.bar]}>
        <LengthSlider width={width - 48} length={length} onLength={onLength} />
      </View>
    </ScrollView>
  );
}

function Heading({ top, children }: { top: number; children: string }) {
  return (
    <View style={[styles.heading, { marginTop: top }]}>
      <T size={20} weight="semibold">
        {children}
      </T>
      <Pressable style={styles.more} hitSlop={8} accessibilityRole="button" accessibilityLabel={`${children} options`}>
        <Icon sf="ellipsis" ion="ellipsis-horizontal" size={19} color="#77767B" weight="heavy" />
      </Pressable>
    </View>
  );
}

const THUMB = 44;

/** Six lengths on a track. The thumb runs under the finger and settles on the nearest. */
function LengthSlider({ width, length, onLength }: { width: number; length: number; onLength: (length: number) => void }) {
  const cell = width / LENGTHS.length;
  // A length that isn't on the track sits on the nearest one, and the thumb still says what it is.
  const index = LENGTHS.reduce((best, l, i) => (Math.abs(l.minutes - length) < Math.abs(LENGTHS[best].minutes - length) ? i : best), 0);
  const other = LENGTHS[index].minutes === length ? null : length < 60 ? `${length}m` : `${Number((length / 60).toFixed(1))}h`;
  const x = useSharedValue(index);
  const held = useSharedValue(0);
  const from = useSharedValue(0);
  const [shown, setShown] = useState(index);

  const choose = (i: number) => {
    setShown(i);
    onLength(LENGTHS[i].minutes);
    selectionAsync();
  };
  useAnimatedReaction(
    () => Math.round(clamp(x.get(), 0, LENGTHS.length - 1)),
    (i, before) => {
      if (before !== null && i !== before) scheduleOnRN(choose, i);
    },
  );
  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    failOffsetY: [-12, 12],
    onActivate: (e) => {
      'worklet';
      from.set(e.x / cell - 0.5 - e.translationX / cell);
      held.set(withSpring(1, MOVE));
    },
    onUpdate: (e) => {
      'worklet';
      x.set(withSpring(clamp(from.get() + e.translationX / cell, 0, LENGTHS.length - 1), { mass: 1, stiffness: 900, damping: 60 }));
    },
    onDeactivate: (e) => {
      'worklet';
      const to = Math.round(clamp(from.get() + (e.translationX + e.velocityX * 0.05) / cell, 0, LENGTHS.length - 1));
      x.set(withSpring(to, MOVE));
      held.set(withSpring(0, MOVE));
    },
  });
  const tap = useTapGesture({
    onDeactivate: (e) => {
      'worklet';
      x.set(withSpring(clamp(Math.floor(e.x / cell), 0, LENGTHS.length - 1), MOVE));
    },
  });
  const gesture = useCompetingGestures(pan, tap);
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() * cell }, { scale: 1 + 0.14 * held.get() }] }));
  const run = useAnimatedStyle(() => ({ width: (x.get() + 1) * cell }));

  return (
    <GestureDetector gesture={gesture}>
      <View
        style={[styles.track, { width }]}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Duration"
        accessibilityValue={{ text: `${length} minutes` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => x.set(clamp(index + (e.nativeEvent.actionName === 'increment' ? 1 : -1), 0, LENGTHS.length - 1))}>
        <Animated.View style={[styles.run, run]} />
        <View style={styles.labels}>
          {LENGTHS.map((l, i) => (
            <T key={l.minutes} size={16} color={i < shown ? '#C3A9AA' : '#B9B9BC'} style={[styles.label, { width: cell }]}>
              {l.label}
            </T>
          ))}
        </View>
        <Animated.View style={[styles.thumb, { width: cell }, thumb]}>
          <T size={16} weight="semibold" color="#FFFFFF">
            {other ?? LENGTHS[shown].on}
          </T>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  card: { marginHorizontal: 16, borderRadius: 27, borderCurve: 'continuous', backgroundColor: '#FFFFFF' },
  date: { marginTop: 24, overflow: 'hidden', borderRadius: 26 },
  heading: { height: 26.4, marginLeft: 36.5, marginRight: 38, marginBottom: 12.8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  more: { width: 26.4, height: 26.4, borderRadius: 13.2, alignItems: 'center', justifyContent: 'center', backgroundColor: '#CFCED3' },
  bar: { height: 60, borderRadius: 30, padding: 8 },
  track: { height: THUMB, borderRadius: THUMB / 2 },
  run: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: THUMB / 2, borderCurve: 'continuous', backgroundColor: '#FDE8E9' },
  labels: { ...StyleSheet.absoluteFill, flexDirection: 'row', alignItems: 'center' },
  label: { textAlign: 'center' },
  thumb: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: THUMB,
    borderRadius: THUMB / 2,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: st.accent,
    boxShadow: '0 1px 9px rgba(200,90,90,0.28)',
  },
});
