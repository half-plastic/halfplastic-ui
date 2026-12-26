import { GlassView, type GlassStyle } from 'expo-glass-effect';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { HAS_GLASS } from '../glass';
import { cr, rounded } from '../theme';

export type BubbleAt = {
  key: number;
  quantity: string;
  name: string;
  /** Middle of the word it belongs to, on the screen. */
  x: number;
  y: number;
};

const H = 48;
/** Middle of the word to middle of the bubble. */
const LIFT = 38;
/** How far under its resting place it starts and ends. */
const DROP = 23;
const EDGE = 15.5;
const STAY = 950;
const LEAVE = 120;

/**
 * The amount of a tapped ingredient, in a small glass capsule that rises off
 * the word, stays for a moment and sinks back. The glass comes and goes with
 * its own system animation, because fading a glass view's parent turns it off.
 */
export function Bubble({ at, color, onDone }: { at: BubbleAt; color: string; onDone: () => void }) {
  const { width: screen } = useWindowDimensions();
  const [width, setWidth] = useState(0);
  const [glass, setGlass] = useState<GlassStyle>('none');
  const up = useSharedValue(0);

  useEffect(() => {
    if (width === 0) return;
    up.set(withTiming(1, { duration: 210, easing: Easing.inOut(Easing.quad) }));
    const show = setTimeout(() => setGlass('regular'), 0);
    const hide = setTimeout(() => {
      setGlass('none');
      up.set(withTiming(0, { duration: LEAVE, easing: Easing.in(Easing.quad) }));
    }, STAY);
    const done = setTimeout(onDone, STAY + LEAVE + 60);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
      clearTimeout(done);
    };
    // Runs once, when it knows its own width.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width]);

  const left = Math.min(screen - EDGE - width, Math.max(EDGE, at.x - width / 2));
  const move = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - up.get()) * DROP }] }));
  const ink = useAnimatedStyle(() => ({ opacity: up.get() }));

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[styles.bubble, { left, top: at.y - LIFT - H / 2 }, move]}>
      {HAS_GLASS ? (
        <GlassView glassEffectStyle={{ style: glass, animate: true, animationDuration: 0.16 }} colorScheme="dark" style={styles.glass} />
      ) : (
        <View style={[styles.glass, glass !== 'none' && styles.flat]} />
      )}
      <Animated.View style={ink}>
        <Text style={styles.text} numberOfLines={1}>
          <Text style={[styles.quantity, { color }]}>{at.quantity}</Text> {at.name}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bubble: { position: 'absolute', height: H, paddingHorizontal: 17, justifyContent: 'center' },
  glass: { position: 'absolute', inset: 0, borderRadius: H / 2, borderCurve: 'continuous' },
  flat: { backgroundColor: 'rgba(48,48,51,0.96)' },
  text: { color: cr.text, fontFamily: rounded, fontSize: 20 },
  quantity: { fontWeight: '600', fontVariant: ['tabular-nums'] },
});
