import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';

import { gpt } from '../theme';

const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();
const AnimatedGlassView = Animated.createAnimatedComponent(GlassView);

type Props = {
  style?: StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;
  /** Fill used where liquid glass isn't available. */
  fallbackColor?: string;
  interactive?: boolean;
  children?: ReactNode;
  pointerEvents?: 'auto' | 'none' | 'box-none' | 'box-only';
  /**
   * Leave undefined for glass that is simply there. Pass a boolean to have it
   * materialise (true) and dissolve (false) with the system's own animation.
   *
   * This is the only safe way to bring glass in and out. Fading it, or
   * anything above it, with opacity switches the effect off, and it does not
   * always come back when the opacity returns to 1: the panel is then simply
   * missing while everything drawn on it carries on as normal.
   */
  shown?: boolean;
};

/**
 * A dark liquid-glass surface whose frame can be driven by Reanimated (the
 * composer resizes with the keyboard every frame). Flat fill + hairline rim
 * where glass isn't available.
 */
export function GlassPanel({
  style,
  fallbackColor = gpt.composerFill,
  interactive = false,
  children,
  pointerEvents,
  shown,
}: Props) {
  // Mount with no effect and switch it on a couple of frames later: by then
  // the view is in its window (the slider's is brand new), and there is a
  // state to animate from.
  const staged = shown !== undefined;
  const [ready, setReady] = useState(!staged);
  useEffect(() => {
    if (!staged) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setReady(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [staged]);
  const on = staged ? shown && ready : true;

  if (HAS_GLASS) {
    return (
      <AnimatedGlassView
        glassEffectStyle={
          staged ? { style: on ? 'regular' : 'none', animate: true, animationDuration: on ? 0.28 : 0.18 } : 'regular'
        }
        colorScheme="dark"
        isInteractive={interactive && on}
        pointerEvents={pointerEvents}
        style={[styles.base, style]}>
        {children}
      </AnimatedGlassView>
    );
  }
  return (
    <Animated.View
      pointerEvents={pointerEvents}
      style={[styles.base, on ? styles.flat : null, on ? { backgroundColor: fallbackColor } : null, style]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: { borderCurve: 'continuous', overflow: 'hidden' },
  flat: { borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.16)' },
});
