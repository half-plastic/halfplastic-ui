import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import type { Picture } from './pictures';
import { FLIGHT, RATIO } from './theme';
import { Wash } from './wash';

const PERSPECTIVE = 1100;
/** Degrees per point at first, and the furthest it turns either way: sideways, and up or down. */
const TURN = 0.2;
const MOST_Y = 44;
const MOST_X = 38;
/** At its furthest it is held this much further off, so that the near edge stays on the screen. */
const BACK_OFF = 0.1;
/** Let go and it swings back flat, with a trace of overshoot. */
const FLAT = { duration: 700, dampingRatio: 0.68 } as const;

/** Follows the finger at first, then gets stiffer towards `most`. */
function turn(points: number, most: number) {
  'worklet';
  return most * Math.tanh((points * TURN) / most);
}

/** The drag that would have turned it this far. */
function undo(angle: number, most: number) {
  'worklet';
  return (Math.atanh(Math.max(-0.98, Math.min(0.98, angle / most))) * most) / TURN;
}

type Props = {
  source: Picture;
  label: string;
  from: { x: number; y: number; width: number };
  shares: SharedValue<number[]>;
  onClosed: () => void;
};

/**
 * The card on its own, as wide as the screen allows. It stays where it is:
 * dragging only turns it in space, and a tap puts it back.
 */
export function Large({ source, label, from, shares, onClosed }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const width = Math.min(W - 20, (H - 160) / RATIO);
  const height = width * RATIO;
  const k = useSharedValue(0);
  const rx = useSharedValue(0);
  const ry = useSharedValue(0);
  /** Where the finger would have to have started for the card to be as it was when it was caught. */
  const fromX = useSharedValue(0);
  const fromY = useSharedValue(0);
  useEffect(() => {
    k.set(withSpring(1, FLIGHT));
  }, [k]);

  const tilt = usePanGesture({
    minDistance: 3,
    maxPointers: 1,
    onActivate: () => {
      'worklet';
      fromX.set(undo(ry.get(), MOST_Y));
      fromY.set(undo(-rx.get(), MOST_X));
    },
    onUpdate: (e) => {
      'worklet';
      ry.set(turn(fromX.get() + e.translationX, MOST_Y));
      rx.set(-turn(fromY.get() + e.translationY, MOST_X));
    },
    onFinalize: () => {
      'worklet';
      ry.set(withSpring(0, FLAT));
      rx.set(withSpring(0, FLAT));
    },
  });

  const back = useAnimatedStyle(() => ({ opacity: Math.min(1, k.get()) }));
  // One view does all of it. iOS draws a view in perspective soft for as long as a parent of it is scaled.
  const card = useAnimatedStyle(() => {
    const v = k.get();
    const small = from.width / width;
    const x = rx.get() * v;
    const y = ry.get() * v;
    const away = Math.min(1, Math.hypot(x / MOST_X, y / MOST_Y));
    return {
      transform: [
        { translateX: (from.x + from.width / 2 - W / 2) * (1 - v) },
        { translateY: (from.y + (from.width * RATIO) / 2 - H / 2) * (1 - v) },
        { perspective: PERSPECTIVE },
        { rotateX: `${x}deg` },
        { rotateY: `${y}deg` },
        { scale: (small + (1 - small) * v) * (1 - BACK_OFF * away) },
      ],
    };
  });

  return (
    <GestureDetector gesture={tilt}>
      <View style={StyleSheet.absoluteFill} collapsable={false}>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel={`${label}. Close`}
          onPress={() => k.set(withSpring(0, FLIGHT, (done) => done && scheduleOnRN(onClosed)))}>
          <Animated.View style={[StyleSheet.absoluteFill, back]}>
            <Wash shares={shares} />
          </Animated.View>
          {/* A plain view of its own round it, or the half that leans away is cut off behind the background. */}
          <View style={StyleSheet.absoluteFill} collapsable={false}>
            <Animated.View style={[{ position: 'absolute', left: (W - width) / 2, top: (H - height) / 2, width, height }, card]}>
              <Image source={source} style={StyleSheet.absoluteFill} contentFit="fill" />
            </Animated.View>
          </View>
        </Pressable>
      </View>
    </GestureDetector>
  );
}
