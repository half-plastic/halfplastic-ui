import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { PressableScale } from '@/components/pressable-scale';

import type { Playlist } from './data';
import { LAUNCH, layout, rounded, spring, tr } from './theme';

/** Heading and cards come up from under the screen on the same spring, each 50 ms after the one above. */
export function Rising({ clock, order, children }: { clock: SharedValue<number>; order: number; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const t = clock.value - LAUNCH.list - order * 0.05;
    return { transform: [{ translateY: 428 * (1 - spring(t, 5.62, 0.77)) }] };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
}

export function Heading({ children, size = 34.5 }: { children: string; size?: number }) {
  return (
    <Text style={[styles.heading, { fontSize: size, lineHeight: size * 1.2 }]} numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header" accessibilityLabel={children.toLowerCase()}>
      {children}
    </Text>
  );
}

export function PlaylistCard({ list }: { list: Playlist }) {
  return (
    <PressableScale scale={0.98} accessibilityRole="button" accessibilityLabel={`${list.title.replace('\n', ' ')}, ${list.done} of 10`} style={styles.card}>
      <Image source={list.photo} style={StyleSheet.absoluteFill} contentFit="cover" />
      <LinearGradient colors={[`rgba(${list.shade},0)`, `rgba(${list.shade},0.45)`, `rgba(${list.shade},0.86)`]} locations={[0.2, 0.62, 1]} style={StyleSheet.absoluteFill} />
      <View style={styles.words}>
        <Text style={styles.title}>{list.title}</Text>
        <Text style={styles.note}>{list.note}</Text>
      </View>
      <View style={styles.tally}>
        <Text style={[styles.done, list.done === 0 && styles.none]}>{list.done}</Text>
        <Text style={styles.of}>OF</Text>
        <Text style={styles.done}>10</Text>
      </View>
      {list.daily ? (
        <View style={styles.tag}>
          <Text style={styles.tagText}>TAP IN AND VOTE!</Text>
        </View>
      ) : null}
      <View style={[StyleSheet.absoluteFill, styles.rim, list.daily && styles.dailyRim]} pointerEvents="none" />
    </PressableScale>
  );
}

const RADIUS = 21;
const soft = { textShadowColor: 'rgba(0,0,0,0.35)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 } as const;
const styles = StyleSheet.create({
  heading: { fontFamily: rounded, fontWeight: '900', color: tr.heading, textAlign: 'center' },
  card: { height: layout.card, borderRadius: RADIUS, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: '#1C1C1E' },
  rim: { borderRadius: RADIUS, borderCurve: 'continuous', borderWidth: 1.4, borderColor: 'rgba(255,255,255,0.2)' },
  dailyRim: { borderWidth: 4, borderColor: tr.blue },
  words: { position: 'absolute', left: 16, bottom: 13 },
  title: { fontFamily: rounded, fontSize: 33, lineHeight: 31, paddingTop: 6, fontWeight: '800', letterSpacing: -0.1, color: tr.white, ...soft },
  note: { marginTop: 2, fontSize: 14, lineHeight: 17, fontWeight: '800', letterSpacing: 0.45, color: 'rgba(255,255,255,0.62)', ...soft },
  tally: { position: 'absolute', right: 15.5, bottom: 10, flexDirection: 'row', alignItems: 'baseline', gap: 7 },
  done: { fontFamily: rounded, fontSize: 25, lineHeight: 30, fontWeight: '800', color: 'rgba(255,255,255,0.95)', ...soft },
  none: { color: 'rgba(255,255,255,0.68)' },
  of: { fontFamily: rounded, fontSize: 14, lineHeight: 18, fontWeight: '800', color: 'rgba(255,255,255,0.55)', letterSpacing: 0.4, ...soft },
  tag: { position: 'absolute', top: 0, right: 0, height: 27.5, borderBottomLeftRadius: 9, paddingTop: 3, paddingLeft: 8, paddingRight: 15.5, justifyContent: 'center', backgroundColor: tr.blue },
  tagText: { fontSize: 12.2, lineHeight: 15, fontWeight: '800', letterSpacing: -0.15, color: '#EAF3FF' },
});
