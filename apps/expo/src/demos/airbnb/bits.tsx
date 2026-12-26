import { BlurView } from 'expo-blur';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';
import Animated, { useAnimatedProps, type SharedValue } from 'react-native-reanimated';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable, type PressableProps } from '@/components/pressable';
import { ab, font } from './theme';

type Weight = keyof typeof font;

export function T({ size = 14, weight = 'regular', color = ab.text, line, style, ...rest }: TextProps & { size?: number; weight?: Weight; color?: string; line?: number }) {
  return (
    <Text
      maxFontSizeMultiplier={1.15}
      numberOfLines={1}
      {...rest}
      style={[{ fontFamily: font[weight], fontSize: size, lineHeight: line ?? Math.round(size * 1.3), color }, style]}
    />
  );
}

/** A thin round button: the filters, the cross. */
export function RoundButton({ label, size, icon, style, ...rest }: Omit<PressableProps, 'style'> & { label: string; size: number; icon: Omit<IconProps, 'color'>; style?: object }) {
  return (
    <Pressable
      {...rest}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.round, { width: size, height: size, borderRadius: size / 2 }, style]}>
      <Icon {...icon} color={ab.text} />
    </Pressable>
  );
}

const AnimatedBlur = Animated.createAnimatedComponent(BlurView);

/**
 * Puts what is under it out of focus, by `amount` (0 to 100). A blur first laid
 * out while its screen is being pushed sticks at full strength, so it is made
 * once the push has finished.
 */
export function Haze({ amount }: { amount: SharedValue<number> }) {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setSettled(true), 650);
    return () => clearTimeout(id);
  }, []);
  const props = useAnimatedProps(() => ({ intensity: amount.get() }));
  if (!settled) return null;
  return <AnimatedBlur animatedProps={props} tint="light" style={StyleSheet.absoluteFill} pointerEvents="none" />;
}

const styles = StyleSheet.create({
  round: { alignItems: 'center', justifyContent: 'center', backgroundColor: ab.page, borderWidth: 1, borderColor: ab.line },
});
