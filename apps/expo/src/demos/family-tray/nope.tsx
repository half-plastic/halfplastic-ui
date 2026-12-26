import type { ReactNode } from 'react';
import type { Insets, StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';

type NopeProps = {
  label: string;
  /** Where the press area sits in its parent. */
  place?: StyleProp<ViewStyle>;
  /** How its contents are laid out. */
  style?: StyleProp<ViewStyle>;
  /** How far it dips while held. Wide rows want less. */
  dip?: number;
  hitSlop?: number | Insets;
  children: ReactNode;
};

/**
 * For what looks tappable but goes nowhere in this demo. It dips under the
 * finger, then shakes its head with an error haptic, so a tap is never met
 * with silence.
 */
export function Nope({ label, place, style, dip = 0.92, hitSlop = 10, children }: NopeProps) {
  const held = useSharedValue(0);
  const x = useSharedValue(0);
  const body = useAnimatedStyle(() => ({
    opacity: 1 - 0.35 * held.get(),
    transform: [{ translateX: x.get() }, { scale: 1 - (1 - dip) * held.get() }],
  }));
  return (
    <Pressable
      hitSlop={hitSlop}
      style={place}
      onPressIn={() => held.set(withTiming(1, { duration: 80 }))}
      onPressOut={() => held.set(withTiming(0, { duration: 180 }))}
      onPress={() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        x.set(
          withSequence(
            withTiming(-5, { duration: 45 }),
            withTiming(5, { duration: 70 }),
            withTiming(-3, { duration: 65 }),
            withTiming(2, { duration: 55 }),
            withTiming(0, { duration: 55 }),
          ),
        );
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Not part of this demo">
      <Animated.View style={[style, body]}>{children}</Animated.View>
    </Pressable>
  );
}
