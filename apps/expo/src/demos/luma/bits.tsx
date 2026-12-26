import RNMaskedView, { type MaskedViewProps } from '@react-native-masked-view/masked-view';
import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { StyleSheet, Text, View, type ColorValue, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { tones } from './data';

export const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();

/** The package's class typings predate React 19's; same component, usable types. */
export const MaskedView = RNMaskedView as unknown as ComponentType<MaskedViewProps>;

type GlassProps = {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  interactive?: boolean;
  /**
   * Leave undefined for glass that is simply there. Pass a boolean to have it
   * materialise and dissolve with the system's own animation: fading a glass
   * view (or anything above it) with opacity switches the effect off, so this
   * is the only gentle way in.
   */
  shown?: boolean;
};

/** Dark liquid glass, or a flat smoked fill where the system has none. */
export function Glass({ style, children, interactive = false, shown }: GlassProps) {
  const staged = shown !== undefined;
  // Mount with no effect, then switch it on, so there is something to animate from.
  const [ready, setReady] = useState(!staged);
  useEffect(() => {
    if (!staged) return;
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, [staged]);
  const on = staged ? shown && ready : true;

  if (HAS_GLASS) {
    return (
      <GlassView
        glassEffectStyle={staged ? { style: on ? 'regular' : 'none', animate: true, animationDuration: on ? 0.3 : 0.16 } : 'regular'}
        colorScheme="dark"
        isInteractive={interactive && on}
        style={[styles.glass, style]}>
        {children}
      </GlassView>
    );
  }
  return <View style={[styles.glass, on ? styles.flat : null, style]}>{children}</View>;
}

/**
 * What scrolls under a bar melts into a blur and a shade instead of colliding
 * with it: the blur is full strength at the top edge and gone by the bottom.
 */
export function TopBlur({ height, shade, intensity = 44 }: { height: number; shade: string; intensity?: number }) {
  return (
    <View pointerEvents="none" style={[styles.topBlur, { height }]}>
      <MaskedView
        style={StyleSheet.absoluteFill}
        maskElement={
          <LinearGradient colors={['#000', '#000', 'transparent']} locations={[0, 0.62, 1]} style={StyleSheet.absoluteFill} />
        }>
        <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
      </MaskedView>
      <LinearGradient colors={[shade, shade, 'transparent']} locations={[0, 0.34, 1]} style={StyleSheet.absoluteFill} />
    </View>
  );
}

const BLOBS: [string, string][] = [
  ['#FFB36B', '#F0563F'],
  ['#8FD3FF', '#4A6CF7'],
  ['#C9A4FF', '#7A3FE0'],
  ['#9BE7B0', '#1F9D6B'],
  ['#FFD1E3', '#EE5C9C'],
  ['#FFE08A', '#F29A2E'],
  ['#B5C4D9', '#5B6B86'],
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * The avatar people get before they upload a photo: a gradient with a small
 * face. Organisations get their initials on a ring instead.
 */
export function Avatar({ name, size, org = false }: { name: string; size: number; org?: boolean }) {
  const [a, b] = BLOBS[tones[name] ?? hash(name) % BLOBS.length];
  const eye = Math.max(1.2, size * 0.056);
  if (org) {
    const initials = name
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0])
      .join('');
    return (
      <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#fff' }]}>
        <LinearGradient
          colors={[b, a]}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.8, y: 1 }}
          style={{ width: size * 0.86, height: size * 0.86, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontSize: size * 0.34, fontWeight: '700', letterSpacing: -0.3 }}>{initials}</Text>
        </LinearGradient>
      </View>
    );
  }
  return (
    <LinearGradient
      colors={[a, b]}
      start={{ x: 0.25, y: 0 }}
      end={{ x: 0.75, y: 1 }}
      style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <View style={{ flexDirection: 'row', gap: size * 0.095, marginTop: size * 0.04 }}>
        <View style={{ width: eye, height: eye, borderRadius: eye, backgroundColor: 'rgba(24,10,10,0.88)' }} />
        <View style={{ width: eye, height: eye, borderRadius: eye, backgroundColor: 'rgba(24,10,10,0.88)' }} />
      </View>
      <View
        style={{
          width: size * 0.16,
          height: size * 0.08,
          marginTop: size * 0.12,
          borderBottomLeftRadius: size * 0.08,
          borderBottomRightRadius: size * 0.08,
          backgroundColor: 'rgba(24,10,10,0.88)',
        }}
      />
    </LinearGradient>
  );
}

/** A four-point sparkle: the star on the wordmark. */
export function Sparkle({ size, color = '#fff' }: { size: number; color?: ColorValue }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 0 C12.9 7.2 16.8 11.1 24 12 C16.8 12.9 12.9 16.8 12 24 C11.1 16.8 7.2 12.9 0 12 C7.2 11.1 11.1 7.2 12 0 Z" fill={color} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  glass: { borderCurve: 'continuous', overflow: 'hidden' },
  flat: {
    backgroundColor: 'rgba(60,60,66,0.82)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  topBlur: { position: 'absolute', left: 0, right: 0, top: 0 },
  avatar: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
