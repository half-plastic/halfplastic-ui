import { Image } from 'expo-image';
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Flame } from './bits';
import { shortDay, startOfWeek, plusDays } from './days';
import { am, GOALS, lift, type Totals } from './theme';

const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const PAD = 16;

function Dashes({ top, right = PAD, color, thick = 1.4 }: { top: number; right?: number; color: string; thick?: number }) {
  return (
    <View style={[styles.dashes, { top: top - thick / 2, right, height: thick }]} pointerEvents="none">
      {Array.from({ length: 48 }, (_, i) => (
        <View key={i} style={{ width: 6, height: thick, marginRight: 4, backgroundColor: color }} />
      ))}
    </View>
  );
}

function Key({ color, dashed, children }: { color: string; dashed?: boolean; children: string }) {
  return (
    <View style={styles.key}>
      {dashed ? (
        <View style={styles.keyDashes}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={{ width: 4, height: 4, backgroundColor: color }} />
          ))}
        </View>
      ) : (
        <View style={[styles.keyDot, { backgroundColor: color }]} />
      )}
      <Text style={styles.keyText}>{children}</Text>
    </View>
  );
}

function Days({ top, step, first, today, color }: { top: number; step: number; first: number; today: number; color: string }) {
  return LETTERS.map((letter, i) => (
    <Text key={i} style={[styles.day, { top, left: first + step * i - 12, color: i === today ? color : am.soft }]}>
      {letter}
    </Text>
  ));
}

function Bar({ x, width, foot, tall, color }: { x: number; width: number; foot: number; tall: number; color: string }) {
  if (tall <= 0) return null;
  return <View style={[styles.column, { left: x - width / 2, width, top: foot - tall, height: tall, backgroundColor: color }]} />;
}

function Card({ height, children }: { height: number; children: ReactNode }) {
  return <View style={[styles.card, lift, { height }]}>{children}</View>;
}

type ChartProps = { today: number; value: number; width: number };

function CaloriesChart({ today, value, width }: ChartProps) {
  const foot = 219.5;
  const scale = 158 / GOALS.burn;
  const plot = width - 2 * PAD - 30;
  const step = plot / 6.83;
  const first = PAD + step * 0.4;
  const over = value > GOALS.calories;
  return (
    <Card height={292}>
      <View style={styles.head}>
        <Icon sf="fork.knife" ion="restaurant" size={21.5} color={am.fat} />
        <Text style={styles.name}>Calories Consumed</Text>
        <Pressable accessibilityRole="button" hitSlop={10}>
          <Text style={styles.what}>What is this?</Text>
        </Pressable>
      </View>
      {[0, 1000, 2000].map((n) => (
        <View key={n} style={[styles.rule, { top: foot - n * scale, right: PAD + 30 }]} />
      ))}
      <Bar x={first + step * today} width={step * 0.62} foot={foot} tall={Math.min(value, GOALS.burn * 1.05) * scale} color={over ? am.over : am.under} />
      <Dashes top={foot - GOALS.burn * scale} right={PAD + 30} color="rgba(60,60,67,0.2)" />
      <Dashes top={foot - GOALS.calories * scale} right={PAD + 30} color="#96D8A6" />
      <Text style={[styles.mark, { top: foot - GOALS.burn * scale - 6 }]}>2.5K</Text>
      <Text style={[styles.mark, { top: foot - GOALS.calories * scale - 6, color: am.green }]}>2K</Text>
      <Days top={224} step={step} first={first} today={today} color={am.green} />
      <View style={[styles.keys, { top: 261 }]}>
        <Key color={am.under}>Under</Key>
        <Key color={am.over}>Over</Key>
        <Key color="rgba(60,60,67,0.2)" dashed>
          TDEE
        </Key>
        <Key color="#96D8A6" dashed>
          Goal
        </Key>
      </View>
    </Card>
  );
}

type NutrientProps = ChartProps & { name: string; goal: number; color: string; icon: ReactNode };

function NutrientChart({ name, goal, color, icon, today, value, width }: NutrientProps) {
  const foot = 182;
  const line = 74.6;
  const step = (width - 2 * PAD) / 6.83;
  const first = PAD + step * 0.41;
  return (
    <Card height={241.5}>
      <View style={styles.head}>
        {icon}
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.average}>Avg {value}g/day</Text>
      </View>
      <Bar x={first + step * today} width={step * 0.62} foot={foot} tall={Math.min(1.12, value / goal) * (foot - line)} color={color} />
      <Text style={[styles.mark, { top: 58.5, right: PAD + 8 }]}>{goal}g</Text>
      <Dashes top={line} color="rgba(60,60,67,0.3)" />
      <Days top={184.5} step={step} first={first} today={today} color={color} />
      <View style={[styles.keys, { top: 211 }]}>
        <Key color={color}>{name}</Key>
        <Key color="rgba(60,60,67,0.3)" dashed>{`Goal (${goal}g)`}</Key>
      </View>
    </Card>
  );
}

function NoHealth({ height, children }: { height: number; children?: ReactNode }) {
  return (
    <Card height={height}>
      <View style={[StyleSheet.absoluteFill, styles.ghost]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {children}
      </View>
      <View style={styles.health}>
        <Icon sf="heart.slash" ion="heart-dislike-outline" size={33} color="rgba(60,60,67,0.68)" />
        <Text style={styles.healthTitle}>Apple Health Not Connected</Text>
        <Text style={styles.healthText}>Enable in Settings → Apple Health</Text>
      </View>
    </Card>
  );
}

/** What a connected chart would look like, behind the notice. The figures are made up. */
function GhostBars({ width, tall, color, cap }: { width: number; tall: number[]; color: string; cap?: string }) {
  const step = (width - 2 * PAD) / 6.83;
  return tall.map((t, i) => (
    <View key={i} style={[styles.column, { left: PAD + step * i, width: step * 0.83, top: 181 - t, height: t, backgroundColor: color, overflow: 'hidden' }]}>
      {cap ? <View style={{ height: t - 68, backgroundColor: cap }} /> : null}
    </View>
  ));
}

/** The week against the goals. Only today can hold anything: this is the journal's first day. */
export function Stats({ today }: { today: Totals }) {
  const { width: screen } = useWindowDimensions();
  const width = screen - 32;
  const [back, setBack] = useState(0);
  const [now] = useState(() => new Date());
  const sunday = plusDays(startOfWeek(now), -7 * back);
  const weekday = back ? -1 : now.getDay();
  const shown = (n: number) => (back ? 0 : n);

  return (
    <View>
      <View style={styles.week}>
        <Pressable onPress={() => setBack(back + 1)} accessibilityRole="button" accessibilityLabel="Week before" style={[styles.arrow, lift]}>
          <Icon sf="chevron.left" ion="chevron-back" size={15.5} color={am.ink} weight="semibold" />
        </Pressable>
        <View style={styles.weekText}>
          <Text style={styles.range}>
            {shortDay(sunday)} – {shortDay(plusDays(sunday, 6))}
          </Text>
          <Text style={styles.which}>{back === 0 ? 'This Week' : back === 1 ? 'Last Week' : `${back} Weeks Ago`}</Text>
        </View>
        <Pressable
          onPress={() => setBack(back - 1)}
          disabled={!back}
          accessibilityRole="button"
          accessibilityLabel="Week after"
          accessibilityState={{ disabled: !back }}
          style={[styles.arrow, lift, !back && styles.arrowOff]}>
          <Icon sf="chevron.right" ion="chevron-forward" size={15.5} color={back ? am.ink : 'rgba(60,60,67,0.3)'} weight="semibold" />
        </Pressable>
      </View>

      <CaloriesChart today={weekday} value={shown(today.calories)} width={width} />
      <NutrientChart
        name="Protein"
        goal={GOALS.protein}
        color={am.blue}
        icon={<Icon sf="fish.fill" ion="fish" size={21} color={am.protein} />}
        today={weekday}
        value={shown(today.protein)}
        width={width}
      />
      <NutrientChart
        name="Carbs"
        goal={GOALS.carbs}
        color={am.over}
        icon={<Image source={require('@/assets/amy/apple.webp')} style={styles.apple} contentFit="contain" />}
        today={weekday}
        value={shown(today.carbs)}
        width={width}
      />
      <NutrientChart
        name="Fat"
        goal={GOALS.fat}
        color={am.fat}
        icon={<Icon sf="drop.fill" ion="water" size={18} color={am.fat} />}
        today={weekday}
        value={shown(today.fat)}
        width={width}
      />
      <NoHealth height={262}>
        <View style={styles.head}>
          <Flame size={17} />
          <Text style={styles.name}>Total Daily Burn</Text>
          <Text style={styles.average}>Avg 2,100 cal/day</Text>
        </View>
        <GhostBars width={width} tall={[82, 95, 89, 100, 80, 91, 86]} color={am.fat} cap="#FF8A22" />
      </NoHealth>
      <NoHealth height={242}>
        <View style={styles.head}>
          <Icon sf="figure.walk" ion="walk" size={18} color={am.green} />
          <Text style={styles.name}>Steps</Text>
          <Text style={styles.average}>Avg 8k/day</Text>
        </View>
        <GhostBars width={width} tall={[68, 96, 70, 112, 74, 86, 40]} color={am.green} />
      </NoHealth>
      <NoHealth height={99}>
        <Text style={[styles.name, styles.streakName]}>Workout Streak</Text>
      </NoHealth>
      <NoHealth height={99} />
    </View>
  );
}

const styles = StyleSheet.create({
  week: { height: 67, flexDirection: 'row', justifyContent: 'center', paddingTop: 8 },
  weekText: { width: 168.5, alignItems: 'center', paddingTop: 0.5 },
  range: { color: am.ink, fontSize: 17.8, lineHeight: 21, fontWeight: '600', letterSpacing: -0.2 },
  which: { color: am.soft, fontSize: 12, lineHeight: 17, letterSpacing: 0.2 },
  arrow: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFDFD' },
  arrowOff: { backgroundColor: am.round },
  card: { marginHorizontal: 16, marginBottom: 20.4, borderRadius: 20, borderCurve: 'continuous', backgroundColor: am.card, overflow: 'visible' },
  head: { position: 'absolute', left: PAD, right: PAD, top: 15, height: 24, flexDirection: 'row', alignItems: 'center' },
  name: { flex: 1, marginLeft: 8, color: am.ink, fontSize: 17.6, fontWeight: '600' },
  what: { color: '#C030D8', fontSize: 11.8, fontWeight: '500' },
  average: { color: am.soft, fontSize: 14.5 },
  apple: { width: 15.5, height: 17 },
  rule: { position: 'absolute', left: PAD, height: 1, backgroundColor: 'rgba(60,60,67,0.08)' },
  dashes: { position: 'absolute', left: PAD, flexDirection: 'row', overflow: 'hidden' },
  mark: { position: 'absolute', right: PAD + 4.5, width: 30, textAlign: 'right', color: am.soft, fontSize: 9.3, lineHeight: 12, fontWeight: '500' },
  day: { position: 'absolute', width: 24, textAlign: 'center', fontSize: 11.5, lineHeight: 15, fontWeight: '500' },
  column: { position: 'absolute', borderRadius: 5, borderCurve: 'continuous' },
  keys: { position: 'absolute', left: PAD, flexDirection: 'row' },
  key: { flexDirection: 'row', alignItems: 'center', marginRight: 16.5 },
  keyDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  keyDashes: { flexDirection: 'row', gap: 2, marginRight: 6 },
  keyText: { color: am.soft, fontSize: 12, lineHeight: 16, letterSpacing: 0.1 },
  ghost: { opacity: 0.07 },
  streakName: { position: 'absolute', left: 8, top: 29 },
  health: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  healthTitle: { marginTop: 11, color: am.ink, fontSize: 15, lineHeight: 20, fontWeight: '600' },
  healthText: { marginTop: 9, color: am.soft, fontSize: 12.6, lineHeight: 17 },
});
