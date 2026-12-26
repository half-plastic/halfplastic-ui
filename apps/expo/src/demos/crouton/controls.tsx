import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';
import type { SegmentsProps, StepSliderProps } from './controls.types';
import { cr } from './theme';

/** Off iOS. `controls.ios.tsx` has the real controls. */
export function Segments<T extends string>({ options, value, onChange }: SegmentsProps<T>) {
  return (
    <View style={styles.segments}>
      {options.map((o) => (
        <Pressable
          key={o}
          onPress={() => onChange(o)}
          accessibilityRole="button"
          accessibilityLabel={o}
          accessibilityState={{ selected: o === value }}
          style={[styles.segment, o === value && styles.on]}>
          <Text style={styles.label}>{o}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const THUMB = 36;

export function StepSlider({ label, min, max, step, value, onChange }: StepSliderProps) {
  const [width, setWidth] = useState(0);
  const track = Math.max(1, width - THUMB);
  const shown = Math.min(max, Math.max(min, value));
  const last = useSharedValue(shown);
  const held = useSharedValue(0);
  const report = (v: number) => {
    Haptics.selectionAsync();
    onChange(v);
  };
  const pan = Gesture.Pan()
    .activeOffsetX([-4, 4])
    .failOffsetY([-12, 12])
    .onStart(() => {
      last.set(shown);
      held.set(withSpring(1));
    })
    .onUpdate((e) => {
      const at = min + (Math.min(track, Math.max(0, e.x - THUMB / 2)) / track) * (max - min);
      const next = min + Math.round((at - min) / step) * step;
      if (next === last.get()) return;
      last.set(next);
      scheduleOnRN(report, next);
    })
    .onFinalize(() => {
      held.set(withSpring(0));
    });
  const x = ((shown - min) / (max - min)) * track;
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x }, { scale: 1 + held.get() * 0.25 }] }));
  return (
    <GestureDetector gesture={pan}>
      <View
        style={styles.slider}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min, max, now: shown }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onChange(Math.min(max, Math.max(min, shown + (e.nativeEvent.actionName === 'increment' ? step : -step))))}>
        <View style={styles.track} />
        <View style={[styles.track, { right: undefined, width: x + THUMB / 2, backgroundColor: cr.blue }]} />
        <Animated.View style={[styles.thumb, thumb]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  segments: { height: 32, borderRadius: 16, backgroundColor: '#2B2A31', flexDirection: 'row', padding: 2 },
  segment: { flex: 1, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: '#5E5D64' },
  label: { color: cr.text, fontSize: 13, fontWeight: '600' },
  slider: { height: 44, justifyContent: 'center' },
  track: { position: 'absolute', left: 0, right: 0, height: 6, borderRadius: 3, backgroundColor: '#2D2C2F' },
  thumb: { width: THUMB, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF' },
});
