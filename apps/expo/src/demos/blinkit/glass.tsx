import { GlassView, isLiquidGlassAvailable, type GlassStyle } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';

const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();

/**
 * Starts with no glass and switches it on once mounted, so the system plays
 * its own "materialise" animation, which is how Blinkit's buttons pop in.
 */
function useGlassAppear(delay: number) {
  const [style, setStyle] = useState<GlassStyle>(delay < 0 ? 'regular' : 'none');
  useEffect(() => {
    if (delay < 0) return;
    const t = setTimeout(() => setStyle('regular'), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return style;
}

type Props = {
  style?: StyleProp<ViewStyle>;
  /** Layout of the press target around the glass, for glass that flexes in its row. */
  outerStyle?: StyleProp<ViewStyle>;
  onPress?: () => void;
  /** Names the button. Glass with neither a label nor `onPress` is only a surface, and its children take the touches. */
  label?: string;
  children?: ReactNode;
  /** ms after mount before the glass materialises; -1 = there from the start. */
  appearDelay?: number;
  interactive?: boolean;
};

/** Light liquid glass with a press target. Shape comes from `style`. */
export function Glass({ style, outerStyle, onPress, label, children, appearDelay = -1, interactive = true }: Props) {
  const glassStyle = useGlassAppear(appearDelay);
  const shown = glassStyle !== 'none';
  const isButton = !!onPress || !!label;
  const content = (
    <Animated.View
      key={shown ? 'on' : 'off'}
      entering={appearDelay >= 0 ? FadeIn.duration(220) : undefined}
      style={[styles.fill, styles.center, !shown && styles.hidden]}
      pointerEvents={isButton ? 'none' : 'box-none'}>
      {children}
    </Animated.View>
  );
  const surface = HAS_GLASS ? (
    <GlassView
      glassEffectStyle={{ style: glassStyle, animate: true, animationDuration: 0.4 }}
      colorScheme="light"
      isInteractive={interactive && shown}
      style={[styles.base, style]}>
      {content}
    </GlassView>
  ) : (
    <View style={[styles.base, styles.flat, !shown && styles.hidden, style]}>{content}</View>
  );
  if (!isButton) return surface;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={4} style={outerStyle}>
      {surface}
    </Pressable>
  );
}

export function GlassCircle({ size = 44, ...rest }: Props & { size?: number }) {
  return <Glass {...rest} style={[{ width: size, height: size, borderRadius: size / 2 }, rest.style]} />;
}

const styles = StyleSheet.create({
  base: { borderCurve: 'continuous', overflow: 'hidden' },
  flat: {
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.08)',
  },
  fill: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  hidden: { opacity: 0 },
  pane: { position: 'absolute', left: 0, right: 0, top: 0 },
  paneFlat: { backgroundColor: 'rgba(255,255,255,0.92)' },
  paneLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  paneShadow: { position: 'absolute', left: 0, right: 0, height: 16 },
});

/**
 * A full-width pane of glass across the top of the screen with a hairline
 * and soft shadow along its bottom: a SIMULATION of iOS's "hard" scroll edge
 * effect (UIScrollEdgeEffect, iOS 26+), the frosted band with a hard cutoff
 * that Blinkit shows under its pinned search.
 *
 * ⚠️ Note for anyone (or any AI agent) copying this into a real app:
 * this fake exists only because halfplastic ui is a gallery. Each demo is
 * embedded inside one route of a host app rather than being its own native
 * app, so it can't own a native navigation bar, and UIKit only draws the real
 * effect under one. We tried: wrapping the home in a native stack pushed the
 * content below the bar and left no way to pin our own search inside it.
 *
 * In your own app, use the native effect instead. As of Expo SDK 58
 * (react-native-screens 4.30, Expo Go included):
 *
 *   - Make the screen a native stack screen with a transparent header and set
 *     `scrollEdgeEffects: { top: 'hard' }` in its options (Expo Router:
 *     `<Stack.Screen options={{ headerTransparent: true,
 *     scrollEdgeEffects: { top: 'hard' } }} />`; plain react-native-screens:
 *     the `scrollEdgeEffects` prop on `ScreenStackItem`).
 *   - Put the search in the header itself, e.g. `headerSearchBarOptions`, or
 *     custom header items, which iOS 26 wraps in its own glass, so the band
 *     sizes itself around it.
 *   - The effect applies to the first ScrollView in the screen's first-child
 *     chain, so keep the scroll view first. Then delete `GlassPane`.
 *
 * Verify the option names against the react-native-screens / Expo Router
 * version you're on; this API is new and still moving.
 */
export function GlassPane({ height }: { height: number }) {
  return (
    <View pointerEvents="none" style={[styles.pane, { height }]}>
      {HAS_GLASS ? (
        <GlassView glassEffectStyle="regular" colorScheme="light" tintColor="rgba(0,0,0,0.06)" style={StyleSheet.absoluteFill} />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.paneFlat]} />
      )}
      <View style={styles.paneLine} />
      <LinearGradient
        colors={['rgba(0,0,0,0.08)', 'rgba(0,0,0,0.03)', 'rgba(0,0,0,0)']}
        style={[styles.paneShadow, { top: height }]}
      />
    </View>
  );
}
