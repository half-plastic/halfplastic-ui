import { StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { SONG } from './data';
import { colors, type } from './theme';
import type { Song } from './use-song';

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function Progress({ song, width }: { song: Song; width: number }) {
  const { at, playing, second, run } = song;
  const from = useSharedValue(0);
  const held = useSharedValue(0);

  const drag = usePanGesture({
    activeOffsetX: [-4, 4],
    failOffsetY: [-14, 14],
    hitSlop: { top: 14, bottom: 14 },
    onActivate: () => {
      'worklet';
      cancelAnimation(at);
      from.set(at.get());
      held.set(withSpring(1, { mass: 1, stiffness: 500, damping: 36 }));
    },
    onUpdate: (e) => {
      'worklet';
      at.set(Math.min(1, Math.max(0, from.get() + e.translationX / width)));
    },
    onDeactivate: () => {
      'worklet';
      held.set(withSpring(0, { mass: 1, stiffness: 500, damping: 36 }));
      if (playing) run();
    },
  });

  const fill = useAnimatedStyle(() => ({ transform: [{ translateX: (at.get() - 1) * width }] }));
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * width - 6 }, { scale: 1 + held.get() * 0.35 }] }));

  return (
    <View>
      <GestureDetector gesture={drag}>
        <View
          collapsable={false}
          style={styles.touch}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Position in the song"
          accessibilityValue={{ text: `${clock(second)} of ${clock(SONG.seconds)}` }}>
          <View style={styles.track}>
            <Animated.View style={[styles.fill, fill]} />
          </View>
          <Animated.View style={[styles.thumb, thumb]} />
        </View>
      </GestureDetector>
      <View style={styles.times} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={styles.time}>{clock(second)}</Text>
        <Text style={styles.time}>-{clock(SONG.seconds - second)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  touch: { height: 28, justifyContent: 'center' },
  track: { height: 4, borderRadius: 2, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.26)' },
  fill: { height: 4, borderRadius: 2, backgroundColor: colors.white },
  thumb: { position: 'absolute', left: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: colors.white },
  times: { marginTop: -3, flexDirection: 'row', justifyContent: 'space-between' },
  time: { fontFamily: type.regular, fontSize: 11.5, lineHeight: 14, color: 'rgba(255,255,255,0.72)', fontVariant: ['tabular-nums'] },
});
