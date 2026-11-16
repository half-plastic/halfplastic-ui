import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StyleSheet, useWindowDimensions } from 'react-native';
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { colors } from '@/theme';
import { GlassSurface } from './glass-surface';
import { Icon } from './icon';

const SIZE = 54;
const EDGE = 14;
const SNAP = { duration: 450, dampingRatio: 0.78 } as const;

function goHome() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

function snapHaptic() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/**
 * The way out of a full-screen demo. Sits above everything, can be dragged
 * out of the way, and snaps to the nearest side so it never parks on content.
 */
export function FloatingHomeButton() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const minY = insets.top + EDGE;
  const maxY = height - insets.bottom - SIZE - EDGE;
  const leftX = EDGE;
  const rightX = width - SIZE - EDGE;

  const x = useSharedValue(rightX);
  const y = useSharedValue(height * 0.64);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const scale = useSharedValue(1);

  const pan = usePanGesture({
    minDistance: 4,
    onActivate: () => {
      'worklet';
      startX.set(x.get());
      startY.set(y.get());
      scale.set(withTiming(1.08, { duration: 150 }));
    },
    onUpdate: (e) => {
      'worklet';
      x.set(startX.get() + e.translationX);
      y.set(startY.get() + e.translationY);
    },
    onDeactivate: (e) => {
      'worklet';
      // Project where a flick was heading, then pick the side it lands on.
      const projectedX = x.get() + e.velocityX * 0.2;
      const targetX = projectedX + SIZE / 2 < width / 2 ? leftX : rightX;
      const projectedY = y.get() + e.velocityY * 0.1;
      const targetY = Math.min(maxY, Math.max(minY, projectedY));
      x.set(withSpring(targetX, { ...SNAP, velocity: e.velocityX }));
      y.set(withSpring(targetY, { ...SNAP, velocity: e.velocityY }));
      scale.set(withTiming(1, { duration: 200 }));
      scheduleOnRN(snapHaptic);
    },
  });

  const tap = useTapGesture({
    onBegin: () => {
      'worklet';
      scale.set(withTiming(0.9, { duration: 120 }));
    },
    onActivate: () => {
      'worklet';
      scheduleOnRN(goHome);
    },
    onFinalize: () => {
      'worklet';
      scale.set(withTiming(1, { duration: 180 }));
    },
  });

  const gesture = useCompetingGestures(pan, tap);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: scale.get() }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[styles.container, animatedStyle]}
        accessibilityRole="button"
        accessibilityLabel="Back to all animations">
        <GlassSurface
          style={styles.button}
          tintColor="rgba(61,214,240,0.7)"
          fallbackColor={colors.accent}
          interactive>
          <Icon sf="house.fill" ion="home" size={22} color="#FFFFFF" weight="semibold" />
        </GlassSurface>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SIZE,
    height: SIZE,
    zIndex: 1000,
    // No iOS shadow: liquid glass carries its own depth, and a shadow under a
    // view whose pixels change every frame is re-rasterised every frame.
    elevation: 10,
  },
  button: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
  },
});
