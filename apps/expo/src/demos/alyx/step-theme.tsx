import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Icon } from '@/components/icon';
import { Glow, tap } from './bits';
import { RollText } from './roll-text';
import { ax, clamp, smooth, themes, type Theme } from './theme';

const PITCH = 78;
const RING = 35;

/** Pick a theme and everything already on screen takes its colour, pill and buttons included. */
export function StepTheme({ index, onPick }: { index: number; onPick: (i: number) => void }) {
  const theme = themes[index];
  return (
    <View style={styles.root}>
      <RollText width={300} height={40} size={27} color={ax.soft} style={styles.name}>
        {theme.name}
      </RollText>

      <View style={styles.rings}>
        {/* Last first, so each ring comes out from under the one before it. */}
        {[3, 2, 1, 0].map((i) => (
          <Ring
            key={i}
            index={i}
            theme={themes[i]}
            on={i === index}
            onPress={() => {
              tap();
              onPick(i);
            }}
          />
        ))}
      </View>

      <Text style={styles.example}>Example</Text>
      <View style={styles.entry}>
        <View style={styles.entryRow}>
          <Text style={styles.entryName}>Custom Entry</Text>
          <Text style={styles.via}>via Alyx</Text>
        </View>
        <View style={styles.entryRow}>
          <View style={styles.bolts}>
            {[1, 2, 3].map((n) => (
              <View key={n} style={{ opacity: theme.sample >= n * 75 - 30 ? 1 : 0.35 }}>
                <Icon sf="bolt.fill" ion="flash" size={15} color={theme.main} />
              </View>
            ))}
            <RollText width={90} height={20} size={13} weight="medium" color={ax.soft} align="leading" style={styles.mg}>
              {`${theme.sample} mg`}
            </RollText>
          </View>
          <Text style={styles.at}>at 12:59 PM</Text>
        </View>
      </View>

      <View style={styles.year}>
        <Year key={theme.name} theme={theme} />
      </View>
    </View>
  );
}

/**
 * The rings bud off one another: each starts as a solid drop where the last
 * one stands, its far edge running ahead of its near one, and opens into a
 * ring when it gets there.
 */
function Ring({ index, theme, on, onPress }: { index: number; theme: Theme; on: boolean; onPress: () => void }) {
  const far = useSharedValue(index === 0 ? 1 : 0);
  const near = useSharedValue(index === 0 ? 1 : 0);
  const open = useSharedValue(0);
  const tick = useSharedValue(on ? 1 : 0);

  useEffect(() => {
    const at = 380 + index * 170;
    far.set(withDelay(at, withSpring(1, smooth(420, 0.1))));
    near.set(withDelay(at + 90, withSpring(1, smooth(480, 0.1))));
    open.set(withDelay(index === 0 ? 260 : at + 260, withTiming(1, { duration: 260 })));
  }, [far, index, near, open]);
  useEffect(() => {
    tick.set(withSpring(on ? 1 : 0, smooth(320, 0.25)));
  }, [on, tick]);

  const place = useAnimatedStyle(() => {
    const left = PITCH * (index - 1 + near.get());
    const right = PITCH * (index - 1 + far.get()) + RING;
    return { left, width: Math.max(RING * 0.8, right - left), opacity: index === 0 ? 1 : clamp(far.get() * 12, 0, 1) };
  });
  const hole = useAnimatedStyle(() => ({ transform: [{ scale: open.get() }] }));
  const mark = useAnimatedStyle(() => ({ opacity: clamp(tick.get(), 0, 1) * open.get(), transform: [{ scale: 0.4 + 0.6 * tick.get() }] }));

  return (
    <Animated.View style={[styles.ring, place]}>
      <Glow label={theme.name} onPress={onPress} hot={[theme.hot[0], theme.hot[0]]} grow={1.12} style={[styles.disc, { backgroundColor: theme.main }]}>
        <Animated.View style={[styles.hole, hole]} />
        <Animated.View style={mark}>
          <Svg width={17} height={17} viewBox="0 0 17 17">
            <Path d="M3 9.4L6.8 13.4L13.8 3.6" stroke={theme.main} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </Svg>
        </Animated.View>
      </Glow>
    </Animated.View>
  );
}

const WEEKS = 26;
const CELL = 8.8;
const GRID = 11.05;
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MONTHS: [string, number][] = [['Jul', 0.8], ['Aug', 4.8], ['Sep', 9.8], ['Oct', 13.8], ['Nov', 17.8], ['Dec', 22.8]];

/** Half a year of made-up days, bucketed so each shade is a single path. */
const buckets = (() => {
  const out = ['', '', '', '', ''];
  let seed = 41;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let w = 0; w < WEEKS; w++) {
    for (let d = 0; d < 7; d++) {
      const r = next();
      if (w === WEEKS - 1 && d > 2) continue;
      if (r < (d > 4 ? 0.2 : 0.06)) continue;
      const level = w === 0 ? 3 : d > 4 ? (r > 0.62 ? 1 : 0) : r > 0.76 ? 4 : r > 0.42 ? 3 : r > 0.2 ? 2 : 1;
      const x = w * GRID;
      const y = d * GRID;
      const q = 2.7;
      const s = CELL - 2 * q;
      out[level] += `M${x + q} ${y}h${s}q${q} 0 ${q} ${q}v${s}q0 ${q} ${-q} ${q}h${-s}q${-q} 0 ${-q} ${-q}v${-s}q0 ${-q} ${q} ${-q}z`;
    }
  }
  return out;
})();
const SHADE = [0.16, 0.36, 0.58, 0.85, 1];

function Year({ theme }: { theme: Theme }) {
  return (
    <Animated.View entering={FadeIn.duration(320)} exiting={FadeOut.duration(320)} style={StyleSheet.absoluteFill}>
      {MONTHS.map(([m, w]) => (
        <Text key={m} style={[styles.month, { left: 24 + w * GRID }]}>
          {m}
        </Text>
      ))}
      {DAYS.map((d, i) => (
        <Text key={i} style={[styles.day, { top: 28.5 + i * GRID }]}>
          {d}
        </Text>
      ))}
      <Svg width={WEEKS * GRID} height={7 * GRID} style={styles.grid}>
        {buckets.map((d, i) => (
          <Path key={i} d={d} fill={i === 4 ? theme.over : theme.main} opacity={SHADE[i]} />
        ))}
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center' },
  name: { position: 'absolute', top: 71 },
  rings: {
    position: 'absolute',
    top: 124,
    width: 372,
    height: 67,
    borderRadius: 25,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(244,243,247,0.85)',
    paddingLeft: 52,
    paddingTop: 16,
  },
  ring: { position: 'absolute', top: 16, height: RING, marginLeft: 51.5 },
  disc: { height: RING, borderRadius: RING / 2, alignItems: 'center', justifyContent: 'center', boxShadow: '0 5px 12px rgba(70,60,90,0.12)' },
  hole: { position: 'absolute', left: 2.4, right: 2.4, top: 2.4, bottom: 2.4, borderRadius: RING / 2, backgroundColor: '#FBFAFD' },
  example: { position: 'absolute', left: 15, top: 226, color: ax.soft, fontSize: 16.5, fontWeight: '600', letterSpacing: -0.2 },
  entry: {
    position: 'absolute',
    top: 264,
    width: 320,
    height: 88,
    borderRadius: 24,
    borderCurve: 'continuous',
    paddingHorizontal: 16,
    paddingVertical: 15,
    justifyContent: 'space-between',
    backgroundColor: '#E6E4E8',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    boxShadow: '0 8px 20px rgba(70,60,90,0.12)',
  },
  entryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  entryName: { color: ax.ink, fontSize: 21, fontWeight: '600', letterSpacing: -0.4 },
  via: { color: ax.soft, fontSize: 16, fontWeight: '500', letterSpacing: -0.2 },
  bolts: { flexDirection: 'row', alignItems: 'center' },
  mg: { marginLeft: 8 },
  at: { color: ax.soft, fontSize: 13, fontWeight: '500' },
  year: {
    position: 'absolute',
    top: 371,
    width: 320,
    height: 133,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(238,237,242,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
  },
  month: { position: 'absolute', top: 10, color: ax.soft, fontSize: 11, fontWeight: '500' },
  day: { position: 'absolute', left: 11, color: ax.soft, fontSize: 8, fontWeight: '600' },
  grid: { position: 'absolute', left: 24, top: 29.5 },
});
