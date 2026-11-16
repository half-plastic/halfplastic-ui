import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { StyleSheet, View, type ColorValue, type StyleProp, type ViewStyle } from 'react-native';

const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();

type GlassSurfaceProps = {
  style?: StyleProp<ViewStyle>;
  /** Tint for the glass, and the fill colour on platforms without it. */
  tintColor?: ColorValue;
  /** Fallback fill when there's no tint and no liquid glass. */
  fallbackColor?: ColorValue;
  interactive?: boolean;
  children?: ReactNode;
};

/**
 * Liquid glass on iOS 26+, a flat translucent fill everywhere else.
 * Shape (size, radius) comes from `style`; corners are always continuous.
 */
export function GlassSurface({
  style,
  tintColor,
  fallbackColor = 'rgba(58,58,58,0.92)',
  interactive = false,
  children,
}: GlassSurfaceProps) {
  if (HAS_GLASS) {
    return (
      <GlassView
        glassEffectStyle="regular"
        colorScheme="dark"
        tintColor={tintColor}
        isInteractive={interactive}
        style={[styles.base, style]}>
        {children}
      </GlassView>
    );
  }
  return (
    <View style={[styles.base, { backgroundColor: tintColor ?? fallbackColor }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderCurve: 'continuous',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
