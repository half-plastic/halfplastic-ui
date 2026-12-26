import { useEffect, type ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { HeartFace, MoonFace, NoteFace, StarFace, TeacupFace, ToGoCup } from './characters';
import { clamp, mix, MORPH, type Theme } from './theme';

const ICONS: ComponentType<{ size?: number }>[] = [TeacupFace, MoonFace, HeartFace, StarFace, ToGoCup, NoteFace];
const PITCH = 45.3;
const HEIGHT = 31;
const END = 44.5;

/**
 * Where you are in the onboarding: a pill that grows a place at a time. What
 * lies ahead waits outside it, small and pale; each one is taken in, does
 * its step, and turns into a tick.
 */
export function StepPill({ step, theme, width, top }: { step: number; theme: Theme; width: number; top: number }) {
  const at = useSharedValue(step);
  useEffect(() => {
    at.set(withSpring(step, MORPH));
  }, [at, step]);

  const x0 = (width - PITCH * (ICONS.length - 1)) / 2;
  // The last step is the paywall, which has a header of its own: tuck away.
  const root = useAnimatedStyle(() => {
    const gone = clamp(at.get() - (ICONS.length - 2), 0, 1);
    return { opacity: 1 - clamp(gone * 1.5, 0, 1), transform: [{ translateY: -14 * gone }, { scale: 1 - 0.45 * gone }] };
  });
  const pill = useAnimatedStyle(() => ({ width: END + PITCH * Math.max(0, at.get()) }));

  return (
    <Animated.View style={[styles.root, { top }, root]} pointerEvents="none" accessible accessibilityLabel={`Step ${step + 1} of ${ICONS.length}`}>
      <Animated.View style={[styles.pill, { left: x0 - END / 2, backgroundColor: theme.pill }, pill]} />
      {ICONS.map((Icon, i) => (
        <Slot key={i} index={i} at={at} x={x0 + PITCH * i} Icon={Icon} color={theme.main} step={step} />
      ))}
    </Animated.View>
  );
}

type SlotProps = { index: number; at: SharedValue<number>; x: number; Icon: ComponentType<{ size?: number }>; color: string; step: number };

function Slot({ index, at, x, Icon, color, step }: SlotProps) {
  const tick = useSharedValue(step > index ? 1 : 0);
  useEffect(() => {
    tick.set(withDelay(step > index ? 60 : 0, withSpring(step > index ? 1 : 0, MORPH)));
  }, [index, step, tick]);

  const icon = useAnimatedStyle(() => {
    const near = clamp(at.get() - index + 1, 0, 1);
    return { opacity: mix(0.55, 1, near) * (1 - clamp(tick.get() * 1.5, 0, 1)), transform: [{ scale: mix(0.48, 1, near) * (1 - 0.5 * clamp(tick.get(), 0, 1)) }] };
  });
  const done = useAnimatedStyle(() => ({
    opacity: clamp(tick.get() * 2, 0, 1),
    transform: [{ scale: Math.max(0.001, tick.get()) }],
  }));
  return (
    <View style={[styles.slot, { left: x - 16 }]}>
      <Animated.View style={[styles.center, icon]}>
        <Icon size={23} />
      </Animated.View>
      <Animated.View style={[styles.center, done]}>
        <Svg width={18} height={18} viewBox="0 0 18 18">
          <Circle cx={9} cy={9} r={8.8} fill={color} />
          <Path d="M5.6 9.6L8 12.2L12.6 5.8" stroke="rgba(255,255,255,0.72)" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 0, right: 0, height: HEIGHT },
  pill: {
    position: 'absolute',
    height: HEIGHT,
    borderRadius: 15,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    boxShadow: '0 5px 14px rgba(60,60,120,0.18)',
    transitionProperty: 'backgroundColor',
    transitionDuration: '280ms',
  },
  slot: { position: 'absolute', width: 32, height: HEIGHT },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
