import { memo, useEffect } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { GlassButton } from './glass';
import { footOf, ki, metrics } from './theme';
import { Wordmark } from './wordmark';

/** Squared paper. */
const Paper = memo(function Paper() {
  const { width, height } = useWindowDimensions();
  const lines = (length: number, from: number) =>
    Array.from({ length: Math.ceil(length / metrics.square) }, (_, i) => from + (i + 1) * metrics.square);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {lines(width, -2.5).map((x) => (
        <View key={`x${x}`} style={[styles.down, { left: x }]} />
      ))}
      {lines(height, -2).map((y) => (
        <View key={`y${y}`} style={[styles.across, { top: y }]} />
      ))}
    </View>
  );
});

/** The hand that waves from the profile button until you have been there. */
function Wave() {
  const swing = useSharedValue(0);
  useEffect(() => {
    swing.set(withRepeat(withTiming(1, { duration: 580, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(swing);
  }, [swing]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${22 * swing.get()}deg` }] }));
  return (
    <Animated.View style={[styles.hand, style]}>
      <Text style={[styles.emoji, styles.palm]}>👋</Text>
    </Animated.View>
  );
}

type Props = {
  /** Shown on the profile button once you have been there; a waving hand until then. */
  face: string | null;
  onAdd: () => void;
  onProfile: () => void;
};

export function Home({ face, onAdd, onProfile }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.page}>
      <Paper />
      <Wordmark color="#0E0E0E" />
      <View style={[styles.bar, { bottom: footOf(insets.bottom) }]} pointerEvents="box-none">
        <GlassButton label="Add a coffee" onPress={onAdd} style={styles.round}>
          <Icon sf="plus" ion="add" size={21} color={ki.ink} weight="medium" />
        </GlassButton>
        <GlassButton label="Your profile" onPress={onProfile} style={styles.round}>
          {face ? <Text style={styles.emoji}>{face}</Text> : <Wave />}
        </GlassButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: ki.paper },
  down: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: ki.square },
  across: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: ki.square },
  bar: { position: 'absolute', left: 21.5, right: 23.5, flexDirection: 'row', justifyContent: 'space-between' },
  round: { width: metrics.round, height: metrics.round, borderRadius: metrics.round / 2 },
  hand: { transformOrigin: '100% 100%' },
  emoji: { fontSize: 25, lineHeight: 31 },
  palm: { fontSize: 24.5, top: 1.5 },
});
