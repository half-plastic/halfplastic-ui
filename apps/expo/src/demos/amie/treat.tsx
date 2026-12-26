import { useEffect } from 'react';
import { StyleSheet, Text, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

/** It pops out of the box, hangs there for a moment, and then falls upwards. */
const POP = 150;
const HANG = 0.29;
const LIFT = 1040;
const SIZE = 33;
const CELL = 50;
const EDGE = 25;

export type Treat = {
  id: number;
  emoji: string;
  /** The middle of the box it comes out of, and which way it pops (in radians). */
  x: number;
  y: number;
  way: number;
  far: number;
  spin: number;
};

export function TreatView({ treat, onGone }: { treat: Treat; onGone: (id: number) => void }) {
  const { id, x, y, way, far, spin } = treat;
  const { width } = useWindowDimensions();
  // Never cut off by the side of the screen.
  const toX = Math.max(EDGE, Math.min(width - EDGE, x + Math.cos(way) * far));
  const toY = y + Math.sin(way) * far;
  /** Seconds until it has left through the top. */
  const life = HANG + Math.sqrt((2 * (toY + CELL)) / LIFT);
  const out = useSharedValue(0);
  const age = useSharedValue(0);

  useEffect(() => {
    out.set(withTiming(1, { duration: POP, easing: Easing.out(Easing.quad) }));
    age.set(
      withTiming(life, { duration: life * 1000, easing: Easing.linear }, () => {
        'worklet';
        scheduleOnRN(onGone, id);
      }),
    );
    // Set off once, when it appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fly = useAnimatedStyle(() => {
    const risen = Math.max(0, age.get() - HANG);
    return {
      transform: [
        { translateX: x + (toX - x) * out.get() - CELL / 2 },
        { translateY: y + (toY - y) * out.get() - (LIFT / 2) * risen * risen - CELL / 2 },
        { rotate: `${spin * age.get()}rad` },
        { scale: 0.15 + 0.85 * out.get() },
      ],
    };
  });

  return (
    <Animated.View style={[styles.treat, fly]} pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants">
      <Text style={styles.emoji} allowFontScaling={false}>
        {treat.emoji}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  treat: { position: 'absolute', left: 0, top: 0, width: CELL, height: CELL, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: SIZE },
});
