import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';

import { Panel, Placeholder } from './panel';
import { LAUNCH, layout, ramp, rounded } from './theme';

function Count({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.count} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.badge}>
        <Text style={styles.value}>{value}</Text>
      </View>
    </View>
  );
}

export function StreakPanel({ width, clock }: { width: number; clock: SharedValue<number> }) {
  // The counts are simply there; the words come up slowly over the rocket as it goes.
  const counts = useAnimatedStyle(() => ({ opacity: clock.value >= LAUNCH.content + 0.02 ? 1 : 0 }));
  const words = useAnimatedStyle(() => ({ opacity: ramp(clock.value, LAUNCH.content + 0.02, LAUNCH.content + 0.52) }));
  return (
    <PressableScale scale={0.985} accessibilityLabel="My Treeo streak">
      <Panel title="MY TREEO STREAK" width={width} fill={['#131313', '#171717']} swoop>
        <View style={styles.lower} />
        <Placeholder emoji="🚀" clock={clock} until={LAUNCH.content + 0.07} />
        <Animated.View style={[styles.words, words]}>
          <Text style={styles.title}>Make today Day 1!</Text>
          <View style={styles.hint}>
            <Icon sf="clock" ion="time-outline" size={16.5} color="#5B5B5D" weight="medium" />
            <Text style={styles.hintText}>Vote now to begin your streak</Text>
          </View>
        </Animated.View>
        <Animated.View style={[styles.counts, counts]}>
          <Count label="CURRENT STREAK" value={0} />
          <Count label="LONGEST" value={0} />
        </Animated.View>
      </Panel>
    </PressableScale>
  );
}

const LOWER = 73;
const styles = StyleSheet.create({
  lower: { position: 'absolute', left: 0, right: 0, top: LOWER, bottom: 0, backgroundColor: '#0F0F0F' },
  words: { position: 'absolute', left: 13.5, top: 12 },
  title: { fontFamily: rounded, fontSize: 23.7, lineHeight: 29, fontWeight: '900', color: '#FFFFFF' },
  hint: { marginTop: 2.5, flexDirection: 'row', alignItems: 'center', gap: 3.5 },
  hintText: { fontSize: 16.6, lineHeight: 21, color: '#5B5B5D' },
  counts: { position: 'absolute', left: 14, top: LOWER, height: layout.panel - 21.5 - LOWER, flexDirection: 'row', alignItems: 'center', gap: 14.5 },
  count: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  label: { fontSize: 12, lineHeight: 15, fontWeight: '700', letterSpacing: 0.3, color: '#5E5E60' },
  badge: { minWidth: 18, height: 17, borderRadius: 4, paddingHorizontal: 5, backgroundColor: '#1E1E1F', alignItems: 'center', justifyContent: 'center' },
  value: { fontSize: 12.5, lineHeight: 15, fontWeight: '800', color: '#D8D8DA' },
});
