import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Pressable } from '@/components/pressable';

const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();

type Props = {
  label: string;
  onPress?: () => void;
  /** Size and corner radius. */
  style: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** A button of light liquid glass that swells and lights up under the finger, or a milky one where there is no glass. */
export function GlassButton({ label, onPress, style, children }: Props) {
  const inside = (
    <View pointerEvents="none" style={styles.middle}>
      {children}
    </View>
  );
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={4}>
      {HAS_GLASS ? (
        <GlassView glassEffectStyle="regular" colorScheme="light" isInteractive style={[styles.base, style]}>
          {inside}
        </GlassView>
      ) : (
        <View style={[styles.base, styles.flat, style]}>{inside}</View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderCurve: 'continuous' },
  flat: { borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)', backgroundColor: 'rgba(255,255,255,0.92)', boxShadow: '0px 3px 14px rgba(0,0,0,0.06)' },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
