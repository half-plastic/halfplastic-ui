import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { cancelAnimation, useSharedValue, withDecay, withSpring, type SharedValue } from 'react-native-reanimated';

import { rubber } from './camera';
import { SLIDE } from './theme';

/** One session's thumbnails. Only scrolls when there are more than fit. */
export function OverviewPage({ over, scroll, active, children }: { over: number; scroll: SharedValue<number>; active: boolean; children: ReactNode }) {
  const from = useSharedValue(0);
  const pan = usePanGesture({
    enabled: active && over > 0,
    maxPointers: 1,
    activeOffsetY: [-10, 10],
    failOffsetX: [-12, 12],
    onActivate: (e) => {
      'worklet';
      cancelAnimation(scroll);
      from.set(scroll.get() + e.translationY);
    },
    onUpdate: (e) => {
      'worklet';
      const to = from.get() - e.translationY;
      const past = to < 0 ? to : to > over ? to - over : 0;
      scroll.set(past === 0 ? to : to - past + rubber(past / 300) * 300);
    },
    onDeactivate: (e) => {
      'worklet';
      const at = scroll.get();
      if (at < 0 || at > over) scroll.set(withSpring(at < 0 ? 0 : over, { ...SLIDE, velocity: -e.velocityY }));
      else scroll.set(withDecay({ velocity: -e.velocityY, clamp: [0, over], rubberBandEffect: true, rubberBandFactor: 0.6 }));
    },
  });
  return (
    <GestureDetector gesture={pan}>
      <View pointerEvents={active ? 'auto' : 'box-none'} style={StyleSheet.absoluteFill}>
        {children}
      </View>
    </GestureDetector>
  );
}
