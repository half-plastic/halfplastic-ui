import { Canvas, Circle, Path, Skia } from '@shopify/react-native-skia';
import { BlurView } from 'expo-blur';
import { useEffect, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { Flame } from './bits';
import { Glass } from './glass';
import { am, GOALS, metrics, thousands, type Totals } from './theme';

const AnimatedBlur = Animated.createAnimatedComponent(BlurView);

const RING = 61.6;
const STROKE = 6;
const ROWS = [
  [
    { key: 'carbs', label: 'Carbs', color: am.carbs },
    { key: 'protein', label: 'Protein', color: am.protein },
    { key: 'fat', label: 'Fat', color: am.fat },
    { key: 'sugar', label: 'Sugar', color: '#FF7EB6', unit: 'g' },
  ],
  [
    { key: 'fiber', label: 'Fiber', color: am.green, unit: 'g' },
    { key: 'sodium', label: 'Sodium', color: am.blue, unit: 'mg' },
  ],
] as const;

const FILL = { duration: 700, easing: Easing.out(Easing.cubic) };

function Ring({ value, goal, color }: { value: number; goal: number; color: string }) {
  const full = useSharedValue(0);
  const arc = useMemo(() => {
    const inset = STROKE / 2;
    return Skia.PathBuilder.Make()
      .addArc(Skia.XYWHRect(inset, inset, RING - STROKE, RING - STROKE), -90, 359.9)
      .build();
  }, []);
  useEffect(() => {
    full.set(withDelay(120, withTiming(Math.min(1, value / goal), FILL)));
  }, [full, value, goal]);
  return (
    <Canvas style={styles.ring}>
      <Circle cx={RING / 2} cy={RING / 2} r={(RING - STROKE) / 2} style="stroke" strokeWidth={STROKE} color={am.rail} />
      {value > 0 ? <Path path={arc} style="stroke" strokeWidth={STROKE} strokeCap="round" color={color} start={0} end={full} /> : null}
    </Canvas>
  );
}

type CardProps = {
  totals: Totals;
  open: boolean;
  /** 0 closed, 1 open: the card's fade and the blur it comes out of. */
  show: SharedValue<number>;
  width: number;
  bottom: number;
};

/** The day against its goals. It comes into focus where it stands; nothing slides. */
export function GoalsCard({ totals, open, show, width, bottom }: CardProps) {
  const eaten = useSharedValue(0);
  useEffect(() => {
    eaten.set(withDelay(120, withTiming(Math.min(1, totals.calories / GOALS.calories), FILL)));
  }, [eaten, totals.calories]);

  const inner = width - 2 * metrics.barSideOpen;
  const content = useAnimatedStyle(() => ({ opacity: interpolate(show.get(), [0, 0.75], [0, 1], 'clamp') }));
  const shade = useAnimatedStyle(() => ({ opacity: show.get() }));
  const haze = useAnimatedProps(() => ({ intensity: interpolate(show.get(), [0, 0.35, 1], [34, 30, 0], 'clamp') }));
  const fill = useAnimatedStyle(() => ({ width: `${eaten.get() * 100}%` }));

  return (
    <View
      pointerEvents={open ? 'auto' : 'none'}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
      style={[styles.card, { bottom }]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.shade, styles.cardShape, shade]} />
      <Glass shown={open} style={[StyleSheet.absoluteFill, styles.cardShape]} />
      <Animated.View style={[StyleSheet.absoluteFill, content]}>
        <Text style={styles.title}>Goals</Text>
        <View style={styles.calories}>
          <Flame size={14.4} />
          <Text style={styles.caloriesLabel}>Calories</Text>
          <Text style={styles.caloriesValue}>
            {thousands(totals.calories)} / {thousands(GOALS.calories)}
          </Text>
        </View>
        <View style={styles.track}>
          <Animated.View style={[styles.fill, fill]} />
        </View>
        {ROWS.map((row, r) => (
          <View key={r} style={[styles.row, { top: r ? 188.5 : 95.8, left: (inner - 320 * (inner / 336)) / 2, width: 320 * (inner / 336) }]}>
            {row.map((item) => (
              <View key={item.key} style={[styles.cell, { width: 80 * (inner / 336) }]} accessible accessibilityLabel={`${item.label}, ${totals[item.key]} of ${GOALS[item.key]}`}>
                <Ring value={totals[item.key]} goal={GOALS[item.key]} color={item.color} />
                <View style={styles.ringText}>
                  <Text style={[styles.value, totals[item.key] > 999 && styles.long]}>{thousands(totals[item.key])}</Text>
                  {'unit' in item ? <Text style={styles.unit}>{item.unit}</Text> : null}
                </View>
                <Text style={styles.label}>{item.label}</Text>
              </View>
            ))}
          </View>
        ))}
      </Animated.View>
      {open ? <AnimatedBlur animatedProps={haze} tint="light" style={[StyleSheet.absoluteFill, styles.cardShape, styles.clip]} /> : null}
    </View>
  );
}

type BarProps = {
  totals: Totals;
  open: boolean;
  /** 0 to 1 as the bar grows to the card's width. */
  grow: SharedValue<number>;
  onPress: () => void;
};

/** The day's totals. The emoji land on it. */
export function TotalsBar({ totals, open, grow, onPress }: BarProps) {
  const frame = useAnimatedStyle(() => ({
    marginHorizontal: interpolate(grow.get(), [0, 1], [metrics.barSide, metrics.barSideOpen]),
    height: interpolate(grow.get(), [0, 1], [metrics.barHeight, metrics.barHeightOpen]),
  }));
  const shade = useAnimatedStyle(() => ({ opacity: grow.get() }));
  const said = `${totals.calories} calories, carbs ${totals.carbs}, protein ${totals.protein}, fat ${totals.fat}`;
  return (
    <Animated.View style={frame}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.shade, styles.barShape, shade]} />
      <Pressable
        onPress={onPress}
        style={StyleSheet.absoluteFill}
        accessibilityRole="button"
        accessibilityLabel={said}
        accessibilityHint={open ? 'Hides your goals' : 'Shows your goals'}
        accessibilityState={{ expanded: open }}>
        <Glass interactive style={[StyleSheet.absoluteFill, styles.barShape]}>
          <View pointerEvents="none" style={styles.bar}>
            <Flame size={12.8} />
            <Text style={[styles.sum, styles.afterFlame]}>{thousands(totals.calories)}</Text>
            {(['carbs', 'protein', 'fat'] as const).map((key) => (
              <View key={key} style={styles.pair}>
                <View style={styles.dot} />
                <Text style={[styles.letter, { color: am[key] }]}>{key[0].toUpperCase()}</Text>
                <Text style={styles.sum}>{thousands(totals[key])}</Text>
              </View>
            ))}
          </View>
        </Glass>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { position: 'absolute', left: metrics.barSideOpen, right: metrics.barSideOpen, height: metrics.cardHeight },
  cardShape: { borderRadius: 34, borderCurve: 'continuous' },
  barShape: { borderRadius: 27, borderCurve: 'continuous' },
  clip: { overflow: 'hidden' },
  shade: { boxShadow: '0px 8px 34px rgba(70,50,75,0.17)' },
  title: { position: 'absolute', left: 20, top: 16, color: am.ink, fontSize: 17, lineHeight: 21, fontWeight: '600' },
  calories: { position: 'absolute', left: 20, right: 21, top: 51, height: 20, flexDirection: 'row', alignItems: 'center' },
  caloriesLabel: { marginLeft: 8, flex: 1, color: am.ink, fontSize: 14.3, fontWeight: '500' },
  caloriesValue: { color: am.ink, fontSize: 14.6, fontWeight: '600', fontVariant: ['tabular-nums'] },
  track: { position: 'absolute', left: 20, right: 20, top: 75.5, height: 8, borderRadius: 4, backgroundColor: am.rail, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: '#FFB800' },
  row: { position: 'absolute', flexDirection: 'row', justifyContent: 'center' },
  cell: { alignItems: 'center' },
  ring: { width: RING, height: RING },
  ringText: { position: 'absolute', top: 0, height: RING, alignItems: 'center', justifyContent: 'center' },
  value: { color: am.ink, fontSize: 15, lineHeight: 18, fontWeight: '600' },
  long: { fontSize: 13 },
  unit: { color: am.soft, fontSize: 9.5, lineHeight: 11 },
  label: { marginTop: 3, color: am.soft, fontSize: 12, lineHeight: 15, fontWeight: '500' },
  bar: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  pair: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 3.4, height: 3.4, borderRadius: 2, marginHorizontal: 10, marginTop: 1.5, backgroundColor: '#C0BBC1' },
  letter: { marginRight: 3.6, fontSize: 13, fontWeight: '500' },
  sum: { color: am.ink, fontSize: 16, fontWeight: '600' },
  afterFlame: { marginLeft: 5 },
});
