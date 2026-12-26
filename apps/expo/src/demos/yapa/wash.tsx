import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue, withTiming, type SharedValue, type WithTimingConfig } from 'react-native-reanimated';

import { cards } from './data';
import { pictures } from './pictures';

/**
 * How much of each card is showing in something that dissolves from card to
 * card. The shares always add up to one, and a new dissolve starts from
 * whatever mixture is up at that moment, so it can be interrupted by the next
 * swipe, and the next, without a jump.
 */
export function useBlend(first: number) {
  const from = useSharedValue<number[]>(cards.map((_, i) => (i === first ? 1 : 0)));
  const target = useSharedValue(first);
  const t = useSharedValue(1);
  const shares = useDerivedValue(() => from.get().map((v, i) => v * (1 - t.get()) + (i === target.get() ? t.get() : 0)));
  const go = (to: number, timing: WithTimingConfig | null) => {
    'worklet';
    if (to === target.get() && t.get() === 1) return;
    from.set(shares.get().slice());
    target.set(to);
    t.set(timing ? 0 : 1);
    if (timing) t.set(withTiming(1, timing));
  };
  return { shares, go };
}

/** The page's background: every card's wash, stacked, with only the ones in the mixture drawn. */
export const Wash = memo(function Wash({ shares, style }: { shares: SharedValue<number[]>; style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      {cards.map((c, i) => (
        <Layer key={c.id} index={i} source={pictures[c.id][2]} shares={shares} />
      ))}
    </Animated.View>
  );
});

function Layer({ index, source, shares }: { index: number; source: number; shares: SharedValue<number[]> }) {
  // Stacked layers hide what is under them, so each one's opacity is its share of the pile so far.
  const style = useAnimatedStyle(() => {
    const all = shares.get();
    let pile = 0;
    for (let i = 0; i <= index; i++) pile += all[i];
    return { opacity: all[index] < 0.001 ? 0 : all[index] / pile };
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Image source={source} contentFit="fill" priority="high" style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}
