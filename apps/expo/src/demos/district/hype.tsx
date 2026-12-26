import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { ds } from './theme';

/** The little flame you tap to say you're hyped for a movie. */
export function HypeButton({ size, on, onPress }: { size: number; on: boolean; onPress: () => void }) {
  const s = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  return (
    <Pressable
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={on ? 'Hyped' : 'Join the hype'}
      onPress={() => {
        if (!on) {
          s.set(withSequence(withTiming(1.25, { duration: 110 }), withSpring(1, { dampingRatio: 0.45, duration: 380 })));
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        onPress();
      }}>
      <Animated.View
        style={[
          styles.btn,
          { width: size, height: size, borderRadius: size / 2 },
          on && styles.on,
          style,
        ]}>
        <Icon
          sf={on ? 'flame.fill' : 'flame'}
          ion={on ? 'flame' : 'flame-outline'}
          size={size * 0.5}
          color={on ? ds.hype : ds.text}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: ds.surfaceHi,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: ds.borderHi,
  },
  on: { backgroundColor: 'rgba(242,169,59,0.16)', borderColor: 'rgba(242,169,59,0.5)' },
});
