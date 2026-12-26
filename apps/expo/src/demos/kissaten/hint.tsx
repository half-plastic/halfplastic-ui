import { useEffect } from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { HINT_DELAY, ki } from './theme';

type Props = {
  text: string;
  shown: boolean;
  /** Which edge the tail grows from, and how far along that edge its tip is. */
  tail: 'top' | 'bottom';
  tip: number;
  /** Where the bubble sits, and its width if it has a fixed one. */
  style: ViewStyle;
};

/**
 * A speech bubble that points at the next button to press. It only fades: in
 * after a pause, out almost at once.
 */
export function Hint({ text, shown, tail, tip, style }: Props) {
  const seen = useSharedValue(0);
  useEffect(() => {
    seen.set(
      shown
        ? withDelay(HINT_DELAY, withTiming(1, { duration: 220, easing: Easing.out(Easing.quad) }))
        : withTiming(0, { duration: 130, easing: Easing.inOut(Easing.quad) }),
    );
  }, [seen, shown]);
  const fade = useAnimatedStyle(() => ({ opacity: seen.get() }));
  const small = tail === 'top';

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      accessibilityElementsHidden={!shown}
      importantForAccessibility={shown ? 'auto' : 'no-hide-descendants'}
      style={[styles.bubble, small ? styles.low : styles.tall, style, fade]}>
      {/* The shadow has a view to itself: it would lie over the tail if they shared one. */}
      <View style={[styles.box, small ? styles.light : styles.deep]} />
      <View style={[styles.tail, small ? styles.tailTop : styles.tailBottom, { left: tip - 9 }]} />
      <Text style={styles.text}>{text}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bubble: { position: 'absolute', paddingHorizontal: 16 },
  tall: { paddingVertical: 16 },
  low: { paddingVertical: 12 },
  box: { ...StyleSheet.absoluteFill, backgroundColor: '#FDFDFD', borderRadius: 17, borderCurve: 'continuous' },
  /** Over the home page: a wide, dark shadow that greys the squares around it. */
  deep: { boxShadow: '0px 3px 16px rgba(0,0,0,0.18), 0px 10px 74px rgba(0,0,0,0.33)' },
  light: { boxShadow: '0px 5px 20px rgba(0,0,0,0.17)' },
  /** A square on its corner, drawn out sideways. */
  tail: { position: 'absolute', width: 18, height: 18, borderRadius: 3, backgroundColor: '#FDFDFD' },
  tailBottom: { bottom: -7.8, transform: [{ scaleX: 1.32 }, { rotate: '45deg' }] },
  tailTop: { top: -6.8, transform: [{ scale: 0.86 }, { rotate: '45deg' }] },
  text: { color: ki.ink, fontSize: 15, lineHeight: 18, textAlign: 'center' },
});
