import RNMaskedView, { type MaskedViewProps } from '@react-native-masked-view/masked-view';
import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import type { ComponentType, ReactNode } from 'react';
import { StyleSheet, View, type ColorValue, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { colors, metrics } from './theme';

export const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();

/** The package's class typings predate React 19's; same component, usable types. */
const MaskedView = RNMaskedView as unknown as ComponentType<MaskedViewProps>;

type GlassProps = { style?: StyleProp<ViewStyle>; tint?: ColorValue; interactive?: boolean; children?: ReactNode };

/** Light liquid glass, or a milky fill where the system has none. Its shape comes from `style`. */
export function Glass({ style, tint, interactive = false, children }: GlassProps) {
  if (!HAS_GLASS) return <View style={[styles.glass, styles.flat, tint ? { backgroundColor: tint } : null, style]}>{children}</View>;
  return (
    <GlassView glassEffectStyle="regular" colorScheme="light" tintColor={tint} isInteractive={interactive} style={[styles.glass, style]}>
      {children}
    </GlassView>
  );
}

type RoundProps = Pick<IconProps, 'sf' | 'ion' | 'weight'> & {
  label: string;
  onPress?: () => void;
  size?: number;
  icon?: number;
  tint?: ColorValue;
  style?: StyleProp<ViewStyle>;
};

export function RoundButton({ sf, ion, weight = 'regular', label, onPress, size = metrics.button, icon = 20, tint, style }: RoundProps) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={style}>
      <Glass interactive tint={tint} style={{ width: size, height: size, borderRadius: size / 2 }}>
        <View pointerEvents="none" style={styles.middle}>
          <Icon sf={sf} ion={ion} size={icon} color={colors.ink} weight={weight} />
        </View>
      </Glass>
    </Pressable>
  );
}

const ABOVE = ['rgba(246,246,240,0.92)', 'rgba(246,246,240,0.84)', 'rgba(248,248,242,0.66)', 'rgba(253,253,248,0)'] as const;
const BELOW = ['rgba(251,251,245,0.94)', 'rgba(251,251,245,0.94)', 'rgba(251,251,245,0.86)', 'rgba(253,253,248,0)'] as const;

/** Rows going under the header or the bar lose focus and sink into the page. */
export function SoftEdge({ side, height, ready }: { side: 'top' | 'bottom'; height: number; ready: boolean }) {
  const up = side === 'bottom';
  const from = { x: 0.5, y: up ? 1 : 0 };
  const to = { x: 0.5, y: up ? 0 : 1 };
  return (
    <View pointerEvents="none" style={[styles.edge, up ? { bottom: 0 } : { top: 0 }, { height }]}>
      {ready ? (
        <MaskedView
          style={StyleSheet.absoluteFill}
          maskElement={<LinearGradient colors={['#000', '#000', 'transparent']} locations={[0, 0.6, 1]} start={from} end={to} style={StyleSheet.absoluteFill} />}>
          <BlurView intensity={60} tint="light" style={StyleSheet.absoluteFill} />
        </MaskedView>
      ) : null}
      <LinearGradient
        colors={up ? BELOW : ABOVE}
        locations={up ? [0, 0.72, 0.86, 1] : [0, 0.5, 0.7, 1]}
        start={from}
        end={to}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  glass: { borderCurve: 'continuous', overflow: 'hidden' },
  flat: { backgroundColor: 'rgba(255,255,250,0.9)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.08)' },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  edge: { position: 'absolute', left: 0, right: 0 },
});
