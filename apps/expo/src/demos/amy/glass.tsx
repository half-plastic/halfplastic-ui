import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Pressable } from '@/components/pressable';

export const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();

type GlassProps = {
  style?: StyleProp<ViewStyle>;
  interactive?: boolean;
  /** Takes the glass itself away, softly. Fading a parent would switch it off for good. */
  shown?: boolean;
  children?: ReactNode;
};

/** Light liquid glass, or a milky fill where there is none. Shape comes from `style`. */
export function Glass({ style, interactive = false, shown = true, children }: GlassProps) {
  if (!HAS_GLASS) return <View style={[styles.base, shown && styles.flat, style]}>{children}</View>;
  return (
    <GlassView
      glassEffectStyle={{ style: shown ? 'regular' : 'none', animate: true, animationDuration: shown ? 0.3 : 0.12 }}
      colorScheme="light"
      isInteractive={interactive}
      style={[styles.base, shown && styles.edge, style]}>
      {children}
    </GlassView>
  );
}

type GlassButtonProps = {
  label: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** Glass that swells and lights up under the finger. */
export function GlassButton({ label, onPress, style, children }: GlassButtonProps) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6}>
      <Glass interactive style={style}>
        <View pointerEvents="none" style={styles.middle}>
          {children}
        </View>
      </Glass>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderCurve: 'continuous', overflow: 'hidden' },
  /** The hairline a phone draws round light glass; the simulator leaves it out. */
  edge: { borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(70,55,70,0.38)' },
  flat: { backgroundColor: 'rgba(255,252,255,0.86)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(90,70,90,0.28)' },
  middle: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
});
