import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type AnimatedRef, type ScrollHandlerProcessed, type SharedValue } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { LAST, shoes } from './data';
import { SCRUBBER, SHOE_RATIO, STEP } from './theme';

const MINI = 21.7;
/** Room for a thumb on either side of the pill. */
const REACH = 15;
const PAD = (SCRUBBER.height - STEP) / 2;

type Props = {
  at: number;
  top: number;
  strip: AnimatedRef<Animated.ScrollView>;
  stripY: SharedValue<number>;
  onScroll: ScrollHandlerProcessed;
  onPick: (at: number) => void;
};

/** A wheel of small shoes in a pill. Whichever is in the middle is the one on the page. */
export const Scrubber = memo(function Scrubber({ at, top, strip, stripY, onScroll, onPick }: Props) {
  return (
    <View
      style={[styles.reach, { top }]}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Shoe"
      accessibilityValue={{ text: `${shoes[at].name}, ${at + 1} of ${LAST + 1}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onPick(Math.min(LAST, Math.max(0, at + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}>
      <LinearGradient colors={['#333537', '#393C3D', '#3D4346']} style={styles.pill} pointerEvents="none" />
      <View style={styles.clip}>
        <Animated.ScrollView
          ref={strip}
          onScroll={onScroll}
          scrollEventThrottle={1}
          snapToInterval={STEP}
          showsVerticalScrollIndicator={false}
          scrollsToTop={false}
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={{ paddingVertical: PAD }}>
          {shoes.map((s, i) => (
            <Mini key={s.id} i={i} at={at} stripY={stripY} onPick={onPick} />
          ))}
        </Animated.ScrollView>
      </View>
    </View>
  );
});

type MiniProps = { i: number; at: number; stripY: SharedValue<number>; onPick: (at: number) => void };

function Mini({ i, at, stripY, onPick }: MiniProps) {
  const lit = useAnimatedStyle(() => ({ opacity: interpolate(Math.abs(stripY.get() / STEP - i), [0.42, 0.58], [1, 0.36], 'clamp') }));
  return (
    // Every shoe it passes on the way ticks already.
    <Pressable style={styles.step} haptic={i === at} onPress={() => onPick(i)}>
      <Animated.View style={lit}>
        <Image source={shoes[i].small} style={styles.mini} contentFit="fill" />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  reach: { position: 'absolute', right: 0, width: SCRUBBER.width + REACH * 2, height: SCRUBBER.height },
  pill: { position: 'absolute', left: REACH, width: SCRUBBER.width, height: SCRUBBER.height, borderRadius: SCRUBBER.width / 2, overflow: 'hidden' },
  clip: { flex: 1, borderRadius: SCRUBBER.width / 2, overflow: 'hidden' },
  step: { height: STEP, alignItems: 'center', justifyContent: 'center' },
  mini: { width: MINI, height: MINI * SHOE_RATIO, marginBottom: 2 },
});
