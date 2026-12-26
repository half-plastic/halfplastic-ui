import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { HOME } from './theme';

const OWN = process.env.EXPO_OS === 'ios';

/** The grey over everything while the cart is up. Tapping it puts the cart away. */
export function Dim({ on, onPress }: { on: boolean; onPress: () => void }) {
  const style = useAnimatedStyle(() => ({ opacity: withSpring(on ? 0.215 : 0, HOME) }));
  if (!OWN) return null;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.dim, style]} pointerEvents={on ? 'auto' : 'none'}>
      <Pressable haptic={false} onPress={onPress} style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel="Close the cart" accessible={on} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ dim: { backgroundColor: '#000000' } });
