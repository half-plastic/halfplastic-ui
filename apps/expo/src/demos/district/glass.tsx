import { GlassView, isLiquidGlassAvailable, type GlassStyle } from 'expo-glass-effect';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';

export const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();

/**
 * Starts with no glass and switches it on once mounted, so the system plays
 * its own "materialise" animation: how District's card buttons pop in.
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
  onPress?: () => void;
  /** Names the button. Glass with neither a label nor `onPress` is only a surface, and its children take the touches. */
  label?: string;
  children?: ReactNode;
  /** ms after mount before the glass materialises; -1 = there from the start. */
  appearDelay?: number;
  interactive?: boolean;
  /** Extra tint over the glass (and the flat fill without liquid glass). */
  tint?: string;
};

/** Dark liquid glass with a press target. Shape comes from `style`. */
export function Glass({ style, onPress, label, children, appearDelay = -1, interactive = true, tint }: Props) {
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
      colorScheme="dark"
      tintColor={tint}
      isInteractive={interactive && shown}
      style={[styles.base, style]}>
      {content}
    </GlassView>
  ) : (
    <View style={[styles.base, styles.flat, tint ? { backgroundColor: tint } : null, !shown && styles.hidden, style]}>
      {content}
    </View>
  );
  if (!isButton) return surface;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={4}>
      {surface}
    </Pressable>
  );
}

export function GlassCircle({ size = 40, ...rest }: Props & { size?: number }) {
  return <Glass {...rest} style={[{ width: size, height: size, borderRadius: size / 2 }, rest.style]} />;
}

const styles = StyleSheet.create({
  base: { borderCurve: 'continuous', overflow: 'hidden' },
  flat: {
    backgroundColor: 'rgba(40,39,44,0.9)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  fill: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  hidden: { opacity: 0 },
});
