import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { StyleSheet, View, type ColorValue, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { metrics, palettes, usePalette, type Scheme } from './theme';

export const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();

type GlassProps = {
  style?: StyleProp<ViewStyle>;
  /** The header turns dark over the overview whatever the app is set to. */
  scheme?: Scheme;
  tint?: ColorValue;
  interactive?: boolean;
  children?: ReactNode;
};

export function Glass({ style, scheme, tint, interactive = false, children }: GlassProps) {
  const own = usePalette().scheme;
  const as = scheme ?? own;
  if (!HAS_GLASS) {
    return (
      <View style={[styles.base, { backgroundColor: tint ?? palettes[as].glass, borderWidth: StyleSheet.hairlineWidth, borderColor: palettes[as].mapEdge }, style]}>
        {children}
      </View>
    );
  }
  return (
    <GlassView glassEffectStyle="regular" colorScheme={as} tintColor={tint} isInteractive={interactive} style={[styles.base, as === 'light' && styles.edge, style]}>
      {children}
    </GlassView>
  );
}

type RoundProps = {
  label: string;
  onPress?: () => void;
  size?: number;
  scheme?: Scheme;
  tint?: ColorValue;
  selected?: boolean;
  children: ReactNode;
};

/** A round glass button that swells under the finger. */
export function RoundButton({ label, onPress, size = metrics.round, scheme, tint, selected, children }: RoundProps) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }}>
      <Glass interactive scheme={scheme} tint={tint} style={{ width: size, height: size, borderRadius: size / 2 }}>
        <View pointerEvents="none" style={styles.middle}>
          {children}
        </View>
      </Glass>
    </Pressable>
  );
}

type SlotProps = Pick<IconProps, 'sf' | 'ion' | 'weight'> & {
  label: string;
  onPress?: () => void;
  width: number;
  size?: number;
  on?: boolean;
};

/** One button of several sharing a glass capsule. */
export function Slot({ sf, ion, weight, label, onPress, width, size = 21, on }: SlotProps) {
  const palette = usePalette();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: on }}
      style={({ pressed }) => [styles.slot, { width }, pressed && styles.pressed]}>
      {on && <View style={[styles.lit, { backgroundColor: palette.chip }]} />}
      <Icon sf={sf} ion={ion} size={size} color={palette.text} weight={weight} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderCurve: 'continuous', overflow: 'hidden' },
  /** White glass on a white page would have no edge at all. */
  edge: { borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.16)' },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  slot: { height: '100%', alignItems: 'center', justifyContent: 'center' },
  lit: { position: 'absolute', left: 4, right: 4, top: 5, bottom: 5, borderRadius: 17 },
  pressed: { opacity: 0.45 },
});
