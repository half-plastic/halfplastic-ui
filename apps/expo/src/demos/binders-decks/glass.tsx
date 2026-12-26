import { GlassView, isLiquidGlassAvailable, type GlassStyle } from 'expo-glass-effect';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';

export const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();

type SurfaceProps = {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  variant?: GlassStyle;
  interactive?: boolean;
  tint?: string;
  /**
   * Leave undefined for glass that is simply there. Pass a boolean to have
   * the glass materialise (true) and dissolve (false) with the system's own
   * animation: fading a glass view with opacity switches the effect off, so
   * this is the only way to bring one in gently. The children fade with it.
   */
  shown?: boolean;
};

/** Dark liquid glass, or a flat smoked fill where the system has none. */
export function GlassSurface({ style, children, variant = 'regular', interactive = false, tint, shown }: SurfaceProps) {
  // Mount with no effect, then switch it on, so there is something to animate from.
  const [ready, setReady] = useState(shown === undefined);
  useEffect(() => {
    if (shown === undefined) return;
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, [shown]);
  const on = shown === undefined ? true : shown && ready;

  const content = useAnimatedStyle(() => ({
    opacity: withTiming(on ? 1 : 0, { duration: on ? 260 : 160 }),
  }));
  const body =
    shown === undefined ? (
      children
    ) : (
      <Animated.View style={[styles.fill, content]}>{children}</Animated.View>
    );

  if (HAS_GLASS) {
    return (
      <GlassView
        glassEffectStyle={
          shown === undefined ? variant : { style: on ? variant : 'none', animate: true, animationDuration: 0.32 }
        }
        colorScheme="dark"
        tintColor={tint}
        isInteractive={interactive && on}
        style={[styles.base, style]}>
        {body}
      </GlassView>
    );
  }
  return <View style={[styles.base, on ? styles.flat : null, style]}>{body}</View>;
}

type ButtonProps = {
  size?: number;
  onPress?: () => void;
  label: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  shown?: boolean;
};

/** A round glass button: the back chevron and the two ends of the scrubber. */
export function GlassButton({ size = 44, onPress, label, children, style, shown }: ButtonProps) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={style}>
      <GlassSurface interactive shown={shown} style={{ width: size, height: size, borderRadius: size / 2 }}>
        <View style={styles.center} pointerEvents="none">
          {children}
        </View>
      </GlassSurface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderCurve: 'continuous', overflow: 'hidden' },
  flat: {
    backgroundColor: 'rgba(52,50,58,0.86)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  fill: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
