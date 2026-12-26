import { StyleSheet } from 'react-native';

import { Pressable } from '@/components/pressable';
import { gpt } from '../theme';
import type { GlassCircleProps } from './types';

/** Flat stand-in for the glass circle where liquid glass isn't available. */
export function FlatGlassCircle({ size, onPress, label, children }: GlassCircleProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, opacity: pressed ? 0.7 : 1 },
      ]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circle: {
    backgroundColor: gpt.glassFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
