import { LinearGradient, type LinearGradientProps } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { layout, LAUNCH, ramp } from './theme';

type PanelProps = {
  title: string;
  width: number;
  fill: LinearGradientProps['colors'];
  /** The streak's panel is cut wide open at the top right. */
  swoop?: boolean;
  /** Drawn inside the frame and clipped by it. */
  children?: ReactNode;
};

const EDGE = 3.7;
const HEAD = 18;
export const INNER = { width: 2 * EDGE, height: layout.panel - HEAD - 3.5 } as const;

/** The three short lines on either side of a panel's title. */
function Lines({ flip }: { flip?: boolean }) {
  return (
    <View style={[styles.lines, { alignItems: flip ? 'flex-start' : 'flex-end' }]}>
      {[9, 13.5, 18].map((w) => (
        <View key={w} style={[styles.line, { width: w }]} />
      ))}
    </View>
  );
}

/** A brushed grey frame with its title in the top edge. */
export function Panel({ title, width, fill, swoop, children }: PanelProps) {
  return (
    <View style={[styles.frame, { width }]}>
      <LinearGradient colors={['#8E8E8E', '#878787', '#727272', '#5F5F5F']} locations={[0, 0.05, 0.14, 1]} style={StyleSheet.absoluteFill} />
      <View style={styles.head} accessible accessibilityRole="header" accessibilityLabel={title}>
        <Lines />
        <Text style={styles.title}>{title}</Text>
        <Lines flip />
      </View>
      <View style={[styles.inner, swoop && styles.swoop]}>
        <LinearGradient colors={fill} style={StyleSheet.absoluteFill} />
        {children}
      </View>
    </View>
  );
}

/** The emoji that rocks in an empty panel until its content is there. */
export function Placeholder({ emoji, clock, until, size = 46, strength = 1 }: { emoji: string; clock: SharedValue<number>; until: number; size?: number; strength?: number }) {
  const style = useAnimatedStyle(() => {
    const t = clock.value - LAUNCH.head;
    const grown = 1 - (1 - ramp(t, 0, 0.22)) ** 2;
    return {
      opacity: strength * ramp(t, 0, 0.32) * (1 - ramp(clock.value, until, until + 0.13)),
      transform: [{ scale: 0.35 + 0.65 * grown }, { rotate: `${-12 * Math.cos((Math.PI * Math.max(0, t)) / 0.62)}deg` }],
    };
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.center, style]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text style={{ fontSize: size, lineHeight: size * 1.25 }}>{emoji}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  frame: { height: layout.panel, borderRadius: 20, borderCurve: 'continuous', overflow: 'hidden' },
  head: { height: HEAD, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6.5 },
  title: { fontSize: 12, lineHeight: 15, fontWeight: '800', letterSpacing: 0.2, color: '#303030', textShadowColor: 'rgba(255,255,255,0.16)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  lines: { width: 18, gap: 2.6 },
  line: { height: 1.4, backgroundColor: 'rgba(0,0,0,0.15)' },
  inner: { position: 'absolute', left: EDGE, right: EDGE, top: HEAD, bottom: 3.5, borderRadius: 15, borderCurve: 'continuous', overflow: 'hidden' },
  swoop: { borderTopRightRadius: 46 },
  center: { alignItems: 'center', justifyContent: 'center' },
});
