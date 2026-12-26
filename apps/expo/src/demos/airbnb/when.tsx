import { memo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { GestureDetector, type NativeGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedScrollHandler, type SharedValue } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { T } from './bits';
import { dayName, monthsAhead, type Month, type Stay } from './data';
import { ab, at } from './theme';

/** Title and weekdays above the months; the chips below them. */
export const WHEN_HEAD = 96;
export const WHEN_FOOT = 58;
const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const SLACK = ['Exact dates', '± 1 day', '± 2 days', '± 3 days', '± 7 days'];

interface Props {
  width: number;
  height: number;
  stay: Stay;
  onDay: (day: number) => void;
  scroll: NativeGesture;
  scrollY: SharedValue<number>;
}

/** The inside of the second card: months to scroll through, and two days to pick. */
export const When = memo(function When({ width, height, stay, onDay, scroll, scrollY }: Props) {
  const [months] = useState(() => monthsAhead(6));
  const [slack, setSlack] = useState(0);
  const cell = Math.floor(((width - at.cardPad * 2 + 8) / 7) * 2) / 2;
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });
  return (
    <View style={{ width, height }}>
      <T size={26} weight="bold" line={32} accessibilityRole="header" style={styles.title}>
        When’s your trip?
      </T>
      <View style={styles.letters}>
        {LETTERS.map((l, i) => (
          <T key={i} size={12} weight="medium" color={ab.soft} style={{ width: cell, textAlign: 'center' }}>
            {l}
          </T>
        ))}
      </View>
      <View style={styles.rule} />
      <GestureDetector gesture={scroll}>
        <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={styles.months}>
          {months.map((m) => {
            const end = m.days[m.days.length - 1];
            // Months the choice doesn't touch are left alone when it changes.
            const { from, to } = stay;
            const touched = from !== null && from <= end && (to ?? from) >= m.days[0];
            return <MonthGrid key={m.key} month={m} cell={cell} from={touched ? from : null} to={touched ? to : null} onDay={onDay} />;
          })}
        </Animated.ScrollView>
      </GestureDetector>
      <View style={styles.rule} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips} contentContainerStyle={styles.chipsIn}>
        {SLACK.map((s, i) => (
          <Pressable key={s} onPress={() => setSlack(i)} style={[styles.chip, i === slack && styles.chipOn]} accessibilityRole="button" accessibilityState={{ selected: i === slack }}>
            <T size={12} weight="medium" color={i === slack ? ab.text : ab.soft}>
              {s}
            </T>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
});

const MonthGrid = memo(function MonthGrid({ month, cell, from, to, onDay }: { month: Month; cell: number; from: number | null; to: number | null; onDay: (day: number) => void }) {
  return (
    <View>
      <T size={16} weight="semibold" accessibilityRole="header" style={styles.month}>
        {month.name}
      </T>
      <View style={styles.days}>
        {Array.from({ length: month.lead }, (_, i) => (
          <View key={`lead-${i}`} style={{ width: cell, height: cell }} />
        ))}
        {month.days.map((day, i) => {
          const past = day < 0;
          const edge = day === from || day === to;
          const between = from !== null && to !== null && day >= from && day <= to;
          return (
            <Pressable
              key={day}
              disabled={past}
              onPress={() => onDay(day)}
              style={{ width: cell, height: cell, alignItems: 'center', justifyContent: 'center' }}
              accessibilityRole="button"
              accessibilityState={{ selected: edge || between, disabled: past }}
              accessibilityLabel={dayName(day)}>
              {between ? <View style={[styles.band, { left: day === from ? cell / 2 : 0, right: day === to ? cell / 2 : 0 }]} /> : null}
              {edge ? <View style={[styles.edge, { width: cell - 2, height: cell - 2, borderRadius: cell / 2 }]} /> : null}
              <T weight={past ? 'regular' : 'medium'} color={edge ? '#FFFFFF' : past ? '#C4C4C4' : ab.text} style={past && styles.past}>
                {month.first + i}
              </T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  title: { marginLeft: at.cardPad + 1, marginTop: 21.5 },
  letters: { flexDirection: 'row', height: 42.5, alignItems: 'center', paddingHorizontal: at.cardPad - 4 },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: ab.line },
  months: { paddingHorizontal: at.cardPad - 4, paddingBottom: 16 },
  month: { marginTop: 18, marginBottom: 8, marginLeft: 5 },
  days: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 2 },
  band: { position: 'absolute', top: 1, bottom: 1, backgroundColor: '#F2F1F3' },
  edge: { position: 'absolute', backgroundColor: ab.dark },
  past: { textDecorationLine: 'line-through' },
  chips: { flexGrow: 0, height: WHEN_FOOT },
  chipsIn: { paddingHorizontal: at.cardPad, gap: 8, alignItems: 'center' },
  chip: { height: 32, borderRadius: 16, paddingHorizontal: 13, justifyContent: 'center', borderWidth: 1, borderColor: ab.line },
  chipOn: { borderColor: ab.text, backgroundColor: '#F8F7F8' },
});
