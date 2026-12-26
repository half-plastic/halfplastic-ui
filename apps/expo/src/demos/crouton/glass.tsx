import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { StyleSheet, View, type ColorValue, type StyleProp, type ViewStyle } from 'react-native';

import { Pressable } from '@/components/pressable';
import { Icon, type IconProps } from '@/components/icon';
import { cr, metrics } from './theme';

export const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();

type GlassProps = {
  style?: StyleProp<ViewStyle>;
  tint?: ColorValue;
  interactive?: boolean;
  children?: ReactNode;
};

/** Dark liquid glass, or a flat translucent fill where there is none. Shape comes from `style`. */
export function Glass({ style, tint, interactive = false, children }: GlassProps) {
  if (!HAS_GLASS) return <View style={[styles.base, { backgroundColor: tint ?? 'rgba(44,44,47,0.94)' }, style]}>{children}</View>;
  return (
    <GlassView glassEffectStyle="regular" colorScheme="dark" tintColor={tint} isInteractive={interactive} style={[styles.base, style]}>
      {children}
    </GlassView>
  );
}

type GlassButtonProps = Omit<GlassProps, 'interactive'> & {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  outerStyle?: StyleProp<ViewStyle>;
};

/** Glass that swells and lights up under the finger, as the system's buttons do. */
export function GlassButton({ label, onPress, disabled, outerStyle, style, tint, children }: GlassButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={outerStyle}>
      <Glass interactive={!disabled} tint={tint} style={style}>
        <View pointerEvents="none" style={styles.content}>
          {children}
        </View>
      </Glass>
    </Pressable>
  );
}

type RoundProps = Pick<IconProps, 'sf' | 'ion' | 'weight'> & {
  label: string;
  onPress?: () => void;
  size?: number;
  icon?: number;
  color?: ColorValue;
  tint?: ColorValue;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function RoundButton({ sf, ion, weight = 'medium', label, onPress, size = metrics.nav, icon = 20, color = cr.text, tint, disabled, style }: RoundProps) {
  return (
    <GlassButton label={label} onPress={onPress} disabled={disabled} tint={tint} outerStyle={style} style={{ width: size, height: size, borderRadius: size / 2 }}>
      <Icon sf={sf} ion={ion} size={icon} color={color} weight={weight} />
    </GlassButton>
  );
}

/** One slot of a glass capsule holding several buttons. */
export function BarButton({ sf, ion, label, onPress, icon = 22 }: Pick<IconProps, 'sf' | 'ion'> & { label: string; onPress?: () => void; icon?: number }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.slot, pressed && styles.pressed]}>
      <Icon sf={sf} ion={ion} size={icon} color={cr.text} weight="medium" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderCurve: 'continuous', overflow: 'hidden' },
  content: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  slot: { width: 54, height: metrics.nav, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.45 },
});
