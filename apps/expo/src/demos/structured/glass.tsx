import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { StyleSheet, View, type ColorValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

export const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();
export const AnimatedGlass = Animated.createAnimatedComponent(GlassView);

type GlassProps = {
  style?: StyleProp<ViewStyle>;
  tint?: ColorValue;
  /** Without glass. */
  flat?: ColorValue;
  interactive?: boolean;
  children?: ReactNode;
};

/** Light glass whatever the gallery around it is set to; a plain fill where there is none. */
export function Glass({ style, tint, flat = 'rgba(252,252,254,0.96)', interactive = false, children }: GlassProps) {
  if (!HAS_GLASS) return <View style={[styles.base, styles.edge, { backgroundColor: tint ?? flat }, style]}>{children}</View>;
  return (
    <GlassView glassEffectStyle="regular" colorScheme="light" tintColor={tint} isInteractive={interactive} style={[styles.base, style]}>
      {children}
    </GlassView>
  );
}

const styles = StyleSheet.create({
  base: { borderCurve: 'continuous' },
  edge: { borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.14)' },
});
