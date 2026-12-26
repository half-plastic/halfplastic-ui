import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { Easing, interpolate, useAnimatedStyle, useDerivedValue, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Hint, TiltHint } from '@/components/hint';
import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Flame, Wash } from './bits';
import { add, lookUp } from './foods';
import { Glass, GlassButton } from './glass';
import { GoalsCard, TotalsBar } from './goals';
import { Journal, type Meal } from './journal';
import { PileView, usePile } from './pile';
import { StatsSheet } from './stats-sheet';
import { am, metrics, NOTHING } from './theme';

const EASE = Easing.bezier(0.4, 0, 0.2, 1);
/** The card shows a moment after the bar has started to grow. */
const FOCUS = { duration: 300, easing: Easing.linear };
/** How long the emoji keep standing on the bar once the card is up: then the card's top is the floor. */
const HAND_OVER = 1500;
/** What the bar keeps between itself and the keyboard. */
const OVER_KEYBOARD = 10;

/**
 * Amy, a food journal. The cat at the top left drops food: every tap is one
 * emoji that falls, bounces and comes to rest on the bar of totals, until the
 * phone is tilted and it rolls off an end.
 */
export function AmyScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const keyboard = useReanimatedKeyboardAnimation();
  const barFoot = Math.max(insets.bottom, 12) + metrics.barBottom;

  const [open, setOpen] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [totals, setTotals] = useState(NOTHING);
  const streak = totals.calories > 0 ? 1 : 0;

  const grow = useSharedValue(0);
  const show = useSharedValue(0);
  /** Whether the emoji stand on the card rather than the bar. */
  const onCard = useSharedValue(false);
  const lift = useDerivedValue(() => Math.max(0, -keyboard.height.get() - barFoot + OVER_KEYBOARD));

  const cardFoot = barFoot + metrics.barHeightOpen + metrics.cardGap;
  const ledgeY = useDerivedValue(() => {
    const up = onCard.get() ? cardFoot + metrics.cardHeight : barFoot + interpolate(grow.get(), [0, 1], [metrics.barHeight, metrics.barHeightOpen]);
    return height - up - lift.get();
  });
  const ledgeLeft = useDerivedValue(() => interpolate(grow.get(), [0, 1], [metrics.barSide, metrics.barSideOpen]));
  /** What there is still to be found out: the cat, then the tilt, then nothing. */
  const [toFind, setToFind] = useState<'cat' | 'tilt' | null>('cat');
  const pile = usePile({ y: ledgeY, left: ledgeLeft }, () => setToFind(null));
  const taps = useRef(0);
  const feed = () => {
    pile.drop();
    taps.current += 1;
    if (taps.current === 1) setToFind((now) => (now === 'cat' ? 'tilt' : now));
  };

  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const handOver = useRef<ReturnType<typeof setTimeout>>(undefined);
  const later = (run: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.current.delete(id);
      run();
    }, ms);
    timers.current.add(id);
    return id;
  };
  useEffect(() => {
    const all = timers.current;
    return () => all.forEach(clearTimeout);
  }, []);

  const setGoals = (next: boolean) => {
    if (next === open) return;
    setOpen(next);
    clearTimeout(handOver.current);
    grow.set(withTiming(next ? 1 : 0, { duration: 280, easing: EASE }));
    if (next) {
      show.set(withDelay(60, withTiming(1, FOCUS)));
      handOver.current = later(() => onCard.set(true), HAND_OVER);
    } else {
      // It is simply gone, and what stood on it falls to the bar.
      show.set(withTiming(0, { duration: 90, easing: Easing.linear }));
      onCard.set(false);
    }
  };

  const log = (said: string) => {
    const id = Date.now();
    const found = lookUp(said);
    setMeals((all) => [...all, { id, text: said, calories: found.totals.calories, thinking: true }]);
    later(() => {
      setMeals((all) => all.map((meal) => (meal.id === id ? { ...meal, thinking: false } : meal)));
      setTotals((sum) => add(sum, found.totals));
      found.kinds.forEach((kind, i) => later(() => pile.drop(kind, (i + 0.7 + Math.random() * 0.6) / (found.kinds.length + 1)), i * 160));
    }, 900);
  };

  const outward = metrics.barSide - metrics.barSideOpen;
  const spreadLeft = useAnimatedStyle(() => ({ transform: [{ translateX: -grow.get() * outward }] }));
  const spreadRight = useAnimatedStyle(() => ({ transform: [{ translateX: grow.get() * outward }] }));
  const ride = useAnimatedStyle(() => ({ transform: [{ translateY: -lift.get() }] }));

  return (
    <GestureDetector gesture={pile.gesture}>
      <View collapsable={false} style={styles.page}>
        <StatusBar style="dark" />
        <Wash />

        <Animated.View style={[styles.journal, { top: insets.top + 76 }, spreadLeft]}>
          <Journal meals={meals} onLog={log} onWrite={() => setGoals(false)} bottom={barFoot + metrics.barHeight + 30} />
        </Animated.View>

        <View style={[styles.header, { top: insets.top + 3.6 }]} pointerEvents="box-none">
          <Animated.View style={spreadLeft}>
            <Pressable
              onPress={feed}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Amy the cat"
              accessibilityHint="Drops a piece of food"
              style={({ pressed }) => [styles.catButton, pressed && styles.pressed]}>
              <Image source={require('@/assets/amy/cat.webp')} style={styles.cat} contentFit="contain" />
            </Pressable>
          </Animated.View>
          <View style={styles.middle} pointerEvents="box-none">
            <GlassButton label="Today" style={styles.today}>
              <Text style={styles.todayText}>Today</Text>
            </GlassButton>
          </View>
          <Animated.View style={spreadRight}>
            <Glass interactive style={styles.pill}>
              <Pressable onPress={() => setSheet(true)} accessibilityRole="button" accessibilityLabel={`Streak, ${streak} days`} style={styles.streak}>
                <Flame size={14.4} />
                <Text style={styles.streakText}>{streak}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Settings" style={styles.gear}>
                <Icon sf="gearshape.fill" ion="settings-sharp" size={17} color={am.ink} />
              </Pressable>
            </Glass>
          </Animated.View>
        </View>

        <Animated.View style={[StyleSheet.absoluteFill, ride]} pointerEvents="box-none">
          <GoalsCard totals={totals} open={open} show={show} width={width} bottom={cardFoot} />
          <View style={[styles.bar, { bottom: barFoot }]} pointerEvents="box-none">
            <TotalsBar totals={totals} open={open} grow={grow} onPress={() => setGoals(!open)} />
          </View>
        </Animated.View>

        <PileView pile={pile} />
        <Hint show={toFind === 'cat' && !open && !sheet && !meals.length} at={{ x: 50, y: insets.top + 38 }} words={{ x: 98, y: 23 }} bend={0.24} text="tap here" />
        <TiltHint show={toFind === 'tilt' && !open && !sheet} after={2600} at={{ x: width / 2, y: height * 0.42 }} text="tilt your phone" />
        <StatsSheet open={sheet} onClose={() => setSheet(false)} totals={totals} streak={streak} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FCF5F6', overflow: 'hidden' },
  journal: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  header: { position: 'absolute', left: 15.5, right: 15.5, height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  middle: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  catButton: { marginLeft: 1, marginTop: 2 },
  cat: { width: 38, height: 32.4 },
  pressed: { opacity: 0.45 },
  today: { width: 84.5, height: 40, borderRadius: 20 },
  todayText: { color: am.ink, fontSize: 16, fontWeight: '500' },
  pill: { height: 36.8, borderRadius: 18.4, flexDirection: 'row', alignItems: 'center' },
  streak: { height: 36.8, paddingLeft: 13.5, paddingRight: 6, flexDirection: 'row', alignItems: 'center' },
  streakText: { marginLeft: 5.5, color: am.ink, fontSize: 16, fontWeight: '600' },
  gear: { height: 36.8, paddingLeft: 7, paddingRight: 13, alignItems: 'center', justifyContent: 'center' },
  bar: { position: 'absolute', left: 0, right: 0 },
});
