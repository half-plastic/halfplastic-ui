import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

const COLORS = ['#F01040', '#EF1092', '#FC0DC1', '#EE38E8', '#B958F8', '#3E74FC', '#0C7FFC', '#0DB2FC', '#0DC4F4', '#0CD4B4', '#0BE745', '#06E803'] as const;
const STOPS = [0.03, 0.06, 0.115, 0.225, 0.335, 0.445, 0.5, 0.61, 0.72, 0.83, 0.94, 1] as const;

const NAMES = [
  { label: 'ENEMY', ink: '#FF2A63', at: 0.082 },
  { label: 'HATER', ink: '#C94BE6', at: 0.276 },
  { label: 'NEUTRAL', ink: '#4A7DF2', at: 0.502 },
  { label: 'ALLY', ink: '#2FD6E8', at: 0.719 },
  { label: 'FRIEND', ink: '#22D867', at: 0.916 },
] as const;
const FACES = ['😡', '😒', '😐', '😄', '🥰'] as const;

const band = (match: number) => Math.min(4, Math.max(0, Math.floor(match * 5)));

/** How well two people's votes agree, from enemy to friend. The face swells up where it belongs, too big at first. */
export function Meter({ match, width, clock }: { match: number; width: number; clock: SharedValue<number> }) {
  const at = band(match);
  const face = useAnimatedStyle(() => ({
    opacity: clock.value > 0.53 ? 1 : 0,
    transform: [{ scale: interpolate(clock.value, [0.53, 0.6, 0.667, 0.733, 0.8, 0.883, 0.95, 1.01, 1.1, 1.25, 1.43], [0.34, 0.49, 0.7, 0.94, 1.1, 1.25, 1.32, 1.3, 1.21, 1.06, 1], 'clamp') }],
  }));
  return (
    <View style={{ width, height: HEIGHT }} accessible accessibilityLabel={`Your votes say: ${NAMES[at].label.toLowerCase()}`}>
      <View style={styles.body}>
        <LinearGradient colors={COLORS} locations={STOPS} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={['rgba(255,255,255,0.22)', 'rgba(255,255,255,0)', 'rgba(0,0,0,0.12)']} locations={[0, 0.4, 1]} style={styles.bar} />
        <View style={[styles.bar, styles.ticks]}>
          {Array.from({ length: 31 }, (_, i) => (
            <View key={i} style={styles.tick} />
          ))}
        </View>
        <View style={styles.names}>
          {NAMES.map((n) => (
            <View key={n.label} style={[styles.name, { left: n.at * width - 40 }]}>
              <Text style={[styles.label, { color: n.ink }]}>{n.label}</Text>
            </View>
          ))}
        </View>
      </View>
      <Animated.View style={[styles.face, { left: match * width - 32 }, face]}>
        <Text style={styles.emoji}>{FACES[at]}</Text>
      </Animated.View>
    </View>
  );
}

const BAR = 44.5;
const HEIGHT = 67;
const styles = StyleSheet.create({
  body: { height: HEIGHT, borderRadius: 11, borderCurve: 'continuous', overflow: 'hidden' },
  bar: { position: 'absolute', left: 0, right: 0, top: 0, height: BAR },
  ticks: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 7, paddingRight: 7.5 },
  tick: { width: 3.6, height: 28, borderRadius: 2, backgroundColor: 'rgba(0,0,0,0.13)' },
  names: { position: 'absolute', left: 0, right: 0, top: BAR, bottom: 0, backgroundColor: 'rgba(16,16,22,0.76)' },
  name: { position: 'absolute', top: 5.5, width: 80, alignItems: 'center' },
  // The app sets these in SF's wide cut, which React Native can't ask for.
  label: { fontSize: 8.8, lineHeight: 12, fontWeight: '900', transform: [{ scaleX: 1.15 }] },
  face: { position: 'absolute', top: BAR / 2 - 32, width: 64, height: 64, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 50, lineHeight: 62 },
});
