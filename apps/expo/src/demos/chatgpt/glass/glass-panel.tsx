import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';

import { gpt } from '../theme';

const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();
const AnimatedGlassView = Animated.createAnimatedComponent(GlassView);

type Props = {
  style?: StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;
  /** Fill used where liquid glass isn't available. */
  fallbackColor?: string;
  interactive?: boolean;
  children?: ReactNode;
  pointerEvents?: 'auto' | 'none' | 'box-none' | 'box-only';
};

/**
 * A dark liquid-glass surface whose frame can be driven by Reanimated (the
 * composer resizes with the keyboard every frame). Flat fill + hairline rim
 * where glass isn't available.
 */
export function GlassPanel({
  style,
  fallbackColor = gpt.composerFill,
  interactive = false,
  children,
  pointerEvents,
}: Props) {
  if (HAS_GLASS) {
    return (
      <AnimatedGlassView
        glassEffectStyle="regular"
        colorScheme="dark"
        isInteractive={interactive}
        pointerEvents={pointerEvents}
        style={[styles.base, style]}>
        {children}
      </AnimatedGlassView>
    );
  }
  return (
    <Animated.View
      pointerEvents={pointerEvents}
      style={[styles.base, styles.flat, { backgroundColor: fallbackColor }, style]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: { borderCurve: 'continuous', overflow: 'hidden' },
  flat: { borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.16)' },
});
