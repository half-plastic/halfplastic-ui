import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Linking, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { dollars, extrasFor, percent, type Card, type Series } from './data';
import { colors, PANEL_MARGIN, SWAP } from './theme';

export function Panel({ title, locked, help, children, style }: { title?: string; locked?: boolean; help?: boolean; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.panel, style]}>
      {title ? (
        <View style={styles.head}>
          <Text style={styles.title}>{title}</Text>
          {locked ? <Icon sf="lock.fill" ion="lock-closed" size={10} color={colors.ink} /> : null}
          {help ? (
            <Pressable hitSlop={12} accessibilityRole="button" accessibilityLabel={`About ${title}`}>
              <Icon sf="questionmark.circle" ion="help-circle-outline" size={14.5} color={colors.soft} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

type RowProps = Pick<IconProps, 'sf' | 'ion'> & {
  label: string;
  note?: string;
  value?: string;
  tone?: string;
  /** Paid for in the real app: there, but out of focus. */
  hidden?: boolean;
  chevron?: boolean;
  last?: boolean;
  onPress?: () => void;
};

function Row({ sf, ion, label, note, value, tone, hidden, chevron, last, onPress }: RowProps) {
  const body = (
    <>
      <View style={styles.rowIcon}>
        <Icon sf={sf} ion={ion} size={17} color={colors.soft} />
      </View>
      <Text style={styles.rowLabel} numberOfLines={1}>
        {label}
      </Text>
      {note ? <Text style={styles.rowNote}>{note}</Text> : null}
      {value && !hidden ? <Text style={[styles.rowValue, tone ? { color: tone } : null]}>{value}</Text> : null}
      {hidden ? <Smudge width={26} /> : null}
      {chevron ? <Icon sf="chevron.right" ion="chevron-forward" size={13} color={colors.soft} weight="semibold" /> : null}
      {last ? null : <View style={styles.rule} />}
    </>
  );
  if (!onPress) return <View style={styles.row}>{body}</View>;
  return (
    <Pressable style={styles.row} accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
      {body}
    </Pressable>
  );
}

/** A figure too far out of focus to read. */
function Smudge({ width }: { width: number }) {
  return (
    <View style={styles.smudgeBox} accessible accessibilityLabel="Hidden price">
      <View style={[styles.smudge, { width }]} />
    </View>
  );
}

const CONDITIONS: (Pick<IconProps, 'sf' | 'ion'> & { label: string; ink: string; fill: string })[] = [
  { label: 'NM', sf: 'square.fill', ion: 'square', ink: '#16A04E', fill: 'rgba(52,199,110,0.28)' },
  { label: 'LP', sf: 'square.lefthalf.filled', ion: 'square-outline', ink: '#6BA81C', fill: 'rgba(150,215,70,0.32)' },
  { label: 'MP', sf: 'square.righthalf.filled', ion: 'square-outline', ink: '#C0891A', fill: 'rgba(240,190,80,0.36)' },
  { label: 'HP', sf: 'square.bottomhalf.filled', ion: 'square-outline', ink: '#DB5426', fill: 'rgba(245,130,90,0.34)' },
  { label: 'DM', sf: 'square', ion: 'square-outline', ink: '#C81E3E', fill: 'rgba(230,70,100,0.30)' },
];

/** Everything on the Market page below the price. */
export function MarketPanels({ card, series, finish, onAllSales }: { card: Card; series: Series; finish: number; onAllSales: () => void }) {
  const { sales, grades } = extrasFor(card);
  const { price, change, low, high } = series;
  const steady = Math.abs(change) < 8;
  return (
    <>
      <Panel title="By Condition" locked help style={{ height: 111.5 }}>
        <View style={styles.conditions}>
          {CONDITIONS.map((c, i) => (
            <View key={c.label} style={styles.condition}>
              <View style={[styles.conditionChip, { backgroundColor: c.fill }]}>
                <Icon sf={c.sf} ion={c.ion} size={10.5} color={c.ink} weight="bold" />
                <Text style={[styles.conditionText, { color: c.ink }]}>{c.label}</Text>
              </View>
              {i === 0 ? <Text style={styles.conditionPrice}>{dollars(price)}</Text> : <Smudge width={18 + ((i * 7) % 5)} />}
            </View>
          ))}
        </View>
      </Panel>

      <Panel title="Recently Sold">
        {sales.map((s, i) => (
          <Row key={i} sf="shield.lefthalf.filled" ion="shield-half" label={s.grade} note={s.date} value={dollars(s.price)} />
        ))}
        <Row sf="list.bullet" ion="list" label="View all recent sales" chevron last onPress={onAllSales} />
      </Panel>

      <Panel title="Graded" locked>
        <Row sf="rosette" ion="ribbon-outline" label={grades[0].grade} value={dollars(grades[0].price)} />
        <Row sf="rosette" ion="ribbon-outline" label={grades[1].grade} value={dollars(grades[1].price)} hidden />
        <Row sf="list.bullet.rectangle.portrait" ion="document-text-outline" label="All grades" value="Population, gem rate" last />
      </Panel>

      <Panel title="Range">
        <Range price={price} low={low} high={high} />
        <Row sf="arrow.down.to.line" ion="arrow-down" label="Low" value={dollars(low)} />
        <Row sf="arrow.up.to.line" ion="arrow-up" label="High" value={dollars(high)} />
        <Row sf="arrow.up.right" ion="trending-up" label="1M" value={percent(card.finishes[finish].change)} tone={card.finishes[finish].change < 0 ? colors.down : colors.up} last />
      </Panel>

      <Panel title="Buy / Sell / Hold" style={{ paddingBottom: 14.5 }}>
        <Text style={styles.words}>
          {steady
            ? 'No call on this card today. Yapa’s daily read covers the market’s most-moved cards; this one is holding steady outside that set.'
            : change > 0
              ? 'Hold. It has climbed quickly this month, and cards that do often give a little of it back before they settle.'
              : 'Hold. It has slipped this month without much changing hands, so there is no hurry either way.'}
        </Text>
      </Panel>

      <Panel title="Prices by Finish">
        {card.finishes.map((f, i) => (
          <Row key={f.name} sf="dollarsign.circle" ion="cash-outline" label={f.name} value={dollars(f.price)} last={i === card.finishes.length - 1} />
        ))}
      </Panel>

      <Panel title="Buy">
        <Row
          sf="magnifyingglass"
          ion="search"
          label="eBay"
          value="Search"
          last
          onPress={() => Linking.openURL(`https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(`${card.name} ${card.set} ${card.number}`)}`).catch(() => {})}
        />
      </Panel>
    </>
  );
}

const KNOB = 16.5;

function Range({ price, low, high }: { price: number; low: number; high: number }) {
  const at = Math.min(1, Math.max(0, (price - low) / (high - low || 1)));
  // Laid out from the left as a share of the track, so it needs no measuring.
  const knob = useAnimatedStyle(() => ({ left: withTiming(`${at * 100}%`, SWAP) }));
  return (
    <View style={styles.range} accessible accessibilityLabel={`Today's price sits ${Math.round(at * 100)} percent of the way from ${dollars(low)} to ${dollars(high)}`}>
      <View style={styles.trackBox}>
        <LinearGradient colors={['#4E7FE0', '#6BC24E', '#A8B73C', '#D9A03A', '#DD7432']} locations={[0, 0.34, 0.55, 0.78, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.track} />
        <View style={styles.knobRail}>
          <Animated.View style={[styles.knob, knob]} />
        </View>
      </View>
      <View style={styles.ends}>
        <Text style={[styles.end, { color: '#5682DA' }]}>{dollars(low)}</Text>
        <Text style={[styles.end, { color: '#DF7A3C' }]}>{dollars(high)}</Text>
      </View>
      <Text style={styles.caption}>Where today’s price sits, the last month</Text>
      <View style={styles.rule} />
    </View>
  );
}

/** What grading it would bring. The recording never opens this page, so it is kept short. */
export function GradePanels({ card }: { card: Card }) {
  const { grades } = extrasFor(card);
  return (
    <>
      <Panel title="Graded Prices">
        {grades.map((g, i) => (
          <Row key={g.grade} sf="rosette" ion="ribbon-outline" label={g.grade} value={dollars(g.price)} last={i === grades.length - 1} />
        ))}
      </Panel>
      <Panel title="Population">
        {grades.map((g, i) => (
          <Row key={g.grade} sf="person.2" ion="people-outline" label={g.grade} value={g.population.toLocaleString('en-US')} last={i === grades.length - 1} />
        ))}
      </Panel>
    </>
  );
}

/** What the card says about itself. */
export function InfoPanels({ card }: { card: Card }) {
  const rows: [IconProps['sf'], IconProps['ion'], string, string][] = [
    ['square.stack', 'layers-outline', 'Set', card.set],
    ['number', 'pricetag-outline', 'Number', card.number],
    ['sparkles', 'sparkles-outline', 'Rarity', card.rarity],
    ['paintbrush', 'brush-outline', 'Artist', card.artist],
    ['heart', 'heart-outline', 'HP', String(card.hp)],
    ['circle.hexagongrid', 'ellipse-outline', 'Type', card.type],
    ['calendar', 'calendar-outline', 'Released', card.released],
  ];
  return (
    <Panel title="Card">
      {rows.map(([sf, ion, label, value], i) => (
        <Row key={label} sf={sf} ion={ion} label={label} value={value} last={i === rows.length - 1} />
      ))}
    </Panel>
  );
}

export const swapIn = FadeIn.duration(240).delay(60);
export const swapOut = FadeOut.duration(130);

const styles = StyleSheet.create({
  panel: { marginHorizontal: PANEL_MARGIN, borderRadius: 22, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: colors.panel, paddingBottom: 3.4 },
  head: { height: 36.9, paddingTop: 11.5, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 13.5 },
  title: { flex: 1, fontSize: 15.5, color: colors.soft },
  row: { height: 53.2, flexDirection: 'row', alignItems: 'center', paddingRight: 16.5, paddingLeft: 52.5, gap: 11 },
  rowIcon: { position: 'absolute', left: 16, width: 23, alignItems: 'center' },
  rowLabel: { flex: 1, fontSize: 17, color: colors.soft },
  rowNote: { fontSize: 14, color: colors.faint },
  rowValue: { fontSize: 17, color: colors.ink },
  smudgeBox: { height: 16, justifyContent: 'center', paddingHorizontal: 5 },
  smudge: { height: 5, borderRadius: 3, backgroundColor: 'rgba(60,50,80,0.24)', boxShadow: '0 0 7px 4px rgba(60,50,80,0.3)' },
  rule: { position: 'absolute', left: 52.5, right: 0, bottom: 0, height: StyleSheet.hairlineWidth * 1.5, backgroundColor: colors.line },
  conditions: { flexDirection: 'row', paddingHorizontal: 13, marginTop: 12 },
  condition: { flex: 1, alignItems: 'center', gap: 6.5 },
  conditionChip: { height: 23.5, borderRadius: 12, paddingHorizontal: 8.5, flexDirection: 'row', alignItems: 'center', gap: 3.5 },
  conditionText: { fontSize: 13, fontWeight: '700' },
  conditionPrice: { fontSize: 13, lineHeight: 16, fontWeight: '500', color: colors.ink },
  range: { height: 73.1 },
  trackBox: { marginHorizontal: 16, marginTop: 4, height: KNOB, justifyContent: 'center' },
  track: { height: 5.5, borderRadius: 3 },
  knobRail: { position: 'absolute', left: KNOB / 2 - 0.5, right: KNOB / 2 - 0.5, top: 0, bottom: 0 },
  knob: { position: 'absolute', marginLeft: -KNOB / 2, width: KNOB, height: KNOB, borderRadius: KNOB, backgroundColor: '#fff', boxShadow: '0 0.5px 3px rgba(40,20,60,0.35)' },
  ends: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, marginTop: 5 },
  end: { fontSize: 12.6, lineHeight: 17, fontWeight: '600', letterSpacing: 0.3 },
  caption: { fontSize: 12.5, lineHeight: 17, color: colors.soft, marginHorizontal: 16, marginTop: 7.5, letterSpacing: 0.1 },
  words: { fontSize: 16.5, lineHeight: 24.6, color: '#17141D', marginHorizontal: 16, marginTop: 10.5 },
});
