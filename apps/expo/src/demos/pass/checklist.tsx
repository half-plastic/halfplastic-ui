import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { ps, ROW_H, STRONG_H } from './theme';

const CIRCLE = 19;

type RowProps = {
  label: string;
  met: boolean;
  /** Whether the row is on show at all, and its place in the stagger. */
  shown: boolean;
  order: number;
  strong?: boolean;
};

/**
 * One requirement. Meeting it grows a green dot into the circle, pops the
 * tick, and wipes the label green from left to right; losing it runs back.
 */
export function Row({ label, met, shown, order, strong }: RowProps) {
  const [width, setWidth] = useState(0);
  const on = useSharedValue(met ? 1 : 0);
  const wipe = useSharedValue(met ? 1 : 0);
  const appear = useSharedValue(0);

  useEffect(() => {
    on.set(withSpring(met ? 1 : 0, { duration: 420, dampingRatio: met ? 0.62 : 1 }));
    wipe.set(withDelay(met ? 90 : 0, withTiming(met ? 1 : 0, { duration: 300, easing: Easing.out(Easing.quad) })));
  }, [met, on, wipe]);

  useEffect(() => {
    appear.set(
      shown
        ? withDelay(70 + order * 55, withTiming(1, { duration: 260, easing: Easing.out(Easing.quad) }))
        : withDelay(order * 40, withTiming(0, { duration: 150 })),
    );
  }, [shown, order, appear]);

  const row = useAnimatedStyle(() => ({
    opacity: appear.get(),
    transform: [{ translateY: interpolate(appear.get(), [0, 1], [-6, 0]) }],
  }));
  const dot = useAnimatedStyle(() => ({
    opacity: interpolate(on.get(), [0, 0.15], [0, 1], 'clamp'),
    transform: [{ scale: interpolate(on.get(), [0, 1], [0.25, 1]) }],
  }));
  const tick = useAnimatedStyle(() => ({
    opacity: interpolate(on.get(), [0.5, 0.9], [0, 1], 'clamp'),
    transform: [{ scale: interpolate(on.get(), [0.5, 1], [0.4, 1], 'clamp') }],
  }));
  const green = useAnimatedStyle(() => ({ width: wipe.get() * width }));

  const text = [styles.label, strong && styles.strong];

  return (
    <Animated.View style={[styles.row, { height: strong ? STRONG_H : ROW_H }, row]}>
      <View style={styles.circle}>
        <Animated.View style={[styles.dot, dot]} />
        <Animated.View style={tick}>
          <Svg width={CIRCLE} height={CIRCLE} viewBox="0 0 19 19">
            <Path d="M5.4 9.9 L8.3 12.7 L13.7 6.7" stroke="#FFFFFF" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </Svg>
        </Animated.View>
      </View>
      <View>
        <Text style={text} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} numberOfLines={1}>
          {label}
        </Text>
        {/* the same words in green, shown through a window that widens */}
        <Animated.View style={[styles.wipe, green]}>
          <Text style={[text, styles.green, { width: width || undefined }]} numberOfLines={1}>
            {label}
          </Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  circle: {
    width: CIRCLE,
    height: CIRCLE,
    borderRadius: CIRCLE / 2,
    borderWidth: 1.5,
    borderColor: ps.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    width: CIRCLE,
    height: CIRCLE,
    borderRadius: CIRCLE / 2,
    backgroundColor: ps.green,
  },
  label: {
    color: ps.muted,
    fontSize: 15,
    letterSpacing: -0.1,
  },
  strong: {
    fontSize: 16,
    fontWeight: '500',
  },
  wipe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  green: {
    color: ps.greenText,
  },
});
