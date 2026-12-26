import { Host, ZStack } from '@expo/ui/swift-ui';
import {
  accessibilityAddTraits,
  accessibilityLabel,
  frame,
  glassEffect,
  onTapGesture,
} from '@expo/ui/swift-ui/modifiers';
import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { StyleSheet, View } from 'react-native';

import { withTap } from '@/utils/haptics';
import { FlatGlassCircle } from './glass-circle.flat';
import type { GlassCircleProps } from './types';

const HAS_GLASS = isLiquidGlassAvailable();

/**
 * `.glassEffect(.regular.interactive(), in: .circle)`, with the RN-drawn icon
 * floated on top (touches fall through it to the glass, so the system's
 * press squish and glow still happen).
 */
export function GlassCircle({ size, onPress, label, children }: GlassCircleProps) {
  if (!HAS_GLASS) return <FlatGlassCircle size={size} onPress={onPress} label={label}>{children}</FlatGlassCircle>;
  return (
    <View style={{ width: size, height: size }}>
      <Host style={StyleSheet.absoluteFill}>
        <ZStack
          modifiers={[
            frame({ width: size, height: size }),
            glassEffect({ glass: { variant: 'regular', interactive: true }, shape: 'circle' }),
            onTapGesture(withTap(onPress)),
            accessibilityLabel(label),
            accessibilityAddTraits(['isButton']),
          ]}>
          {null}
        </ZStack>
      </Host>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.center]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
