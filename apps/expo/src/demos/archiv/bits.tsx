import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { ar, font } from './theme';

const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();

type TProps = TextProps & { size: number; color?: string; mono?: boolean; medium?: boolean; line?: number; track?: number; style?: StyleProp<TextStyle> };

export function T({ size, color = ar.text, mono, medium, line, track, style, ...rest }: TProps) {
  return (
    <Text
      allowFontScaling={false}
      {...rest}
      style={[
        {
          fontFamily: mono ? font.mono : font.regular,
          fontSize: size,
          fontWeight: medium || mono ? '500' : '400',
          color,
          lineHeight: line,
          letterSpacing: track,
        },
        style,
      ]}
    />
  );
}

/** Light liquid glass with the wide, soft shadow the app gives it. Shape comes from `style`. */
export function Glass({ style, children }: { style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  return (
    <View style={[styles.shadow, style]}>
      {HAS_GLASS ? (
        <GlassView glassEffectStyle="regular" colorScheme="light" isInteractive style={[StyleSheet.absoluteFill, styles.round]} />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.round, styles.flat]} />
      )}
      {children}
    </View>
  );
}

/** SF Symbols leave this much air around a square. */
const AIR = 1.27;

/** The app's drawer: a sharp square with a short bar near the top. */
export function Drawer({ size, color, weight = 'light' }: { size: number; color: string; weight?: 'light' | 'regular' | 'medium' }) {
  return (
    <View style={[styles.drawer, { width: size, height: size }]}>
      <Icon sf="squareshape" ion="square-outline" size={size * AIR} color={color} weight={weight} />
      <View style={[styles.bar, { top: size * -0.02 }]}>
        <Icon sf="minus" ion="remove" size={size * 0.56} color={color} weight={weight === 'light' ? 'regular' : weight} />
      </View>
    </View>
  );
}

export function ArchivedBy({ name, size }: { name: string; size: number }) {
  return (
    <View style={styles.by}>
      <Drawer size={size * 0.86} color={ar.quiet} weight="medium" />
      <T size={size} color={ar.quiet} numberOfLines={1}>
        Archived by{' '}
        <T size={size} color={ar.quiet} medium>
          {name}
        </T>
      </T>
    </View>
  );
}

const SWAP = { mass: 1, stiffness: 420, damping: 26 } as const;

/** A plus that turns over into a tick. */
export function PlusTick({ on, size, plus, tick }: { on: boolean; size: number; plus: string; tick: string }) {
  const plusStyle = useAnimatedStyle(() => ({
    opacity: withSpring(on ? 0 : 1, SWAP),
    transform: [{ rotate: withSpring(on ? '90deg' : '0deg', SWAP) }, { scale: withSpring(on ? 0.3 : 1, SWAP) }],
  }));
  const tickStyle = useAnimatedStyle(() => ({
    opacity: withSpring(on ? 1 : 0, SWAP),
    transform: [{ rotate: withSpring(on ? '0deg' : '-60deg', SWAP) }, { scale: withSpring(on ? 1 : 0.3, SWAP) }],
  }));
  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={[StyleSheet.absoluteFill, plusStyle]}>
        <Icon sf="plus" ion="add" size={size} color={plus} weight="regular" />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, tickStyle]}>
        <Icon sf="checkmark" ion="checkmark" size={size} color={tick} weight="medium" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: { borderRadius: 999, boxShadow: '0 6px 30px rgba(40,34,30,0.2)' },
  round: { borderRadius: 999 },
  flat: { backgroundColor: 'rgba(243,242,240,0.94)' },
  drawer: { alignItems: 'center', justifyContent: 'center' },
  bar: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  by: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
