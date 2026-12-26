import { Image } from 'expo-image';
import { memo, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, withSpring, withTiming, type AnimatedRef, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { cards, dollars, priceOf, subtitle, type Card, type Sort } from './data';
import { Glass, Veil } from './glass';
import { pictures } from './pictures';
import { BAR, colors, COLUMN_GAP, MARGIN, RATIO, ROW_GAP } from './theme';

export type Rect = { x: number; y: number; width: number; height: number };

/** Where every tile is, without measuring anything. `y` is in the list, not on the screen. */
export function useTiles() {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const width = (W - MARGIN * 2 - COLUMN_GAP * 2) / 3;
  const height = width * RATIO;
  const top = insets.top + BAR + 2;
  const rows = Math.ceil(cards.length / 3);
  const content = top + rows * (height + ROW_GAP) + Math.max(insets.bottom, 20) + 112;
  const max = Math.max(0, content - H);
  const rect = (at: number): Rect => {
    'worklet';
    return { x: MARGIN + (at % 3) * (width + COLUMN_GAP), y: top + Math.floor(at / 3) * (height + ROW_GAP), width, height };
  };
  /** The scroll position that puts a tile in the middle of the screen, or as near as the list goes. */
  const centred = (at: number) => {
    'worklet';
    return Math.min(max, Math.max(0, rect(at).y + height / 2 - (H / 2 + 17)));
  };
  return { rect, centred, content, width, height };
}

type Props = {
  order: number[];
  sort: Sort;
  onSort: (sort: Sort) => void;
  scroller: AnimatedRef<Animated.ScrollView>;
  scrollY: SharedValue<number>;
  /** The place whose card is away, on its page or in the air. -1 for none. */
  away: SharedValue<number>;
  onOpen: (at: number) => void;
};

export const Grid = memo(function Grid({ order, sort, onSort, scroller, scrollY, away, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const tiles = useTiles();
  const onScroll = useAnimatedScrollHandler((e) => scrollY.set(e.contentOffset.y));
  return (
    <View style={styles.root}>
      <Animated.ScrollView
        ref={scroller}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ height: tiles.content }}>
        {cards.map((card, i) => {
          const at = order.indexOf(i);
          return <Tile key={card.id} card={card} at={at} rect={tiles.rect(at)} away={away} onOpen={onOpen} />;
        })}
      </Animated.ScrollView>
      <Veil height={insets.top + BAR + 4} strength={0.97} blur={12}>
        <View style={[StyleSheet.absoluteFill, styles.root]} />
      </Veil>
      <Chips sort={sort} onSort={onSort} bottom={Math.max(insets.bottom - 14, 14) + 79} />
      <TabBar bottom={Math.max(insets.bottom - 14.5, 14)} />
    </View>
  );
});

type TileProps = { card: Card; at: number; rect: Rect; away: SharedValue<number>; onOpen: (at: number) => void };

function Tile({ card, at, rect, away, onOpen }: TileProps) {
  const gone = useAnimatedStyle(() => ({ opacity: away.get() === at ? 0 : 1 }));
  // The labels come back a moment after the card has landed.
  const labels = useAnimatedStyle(() => ({ opacity: away.get() === at ? 0 : withTiming(1, { duration: 200 }) }));
  const place = useAnimatedStyle(() => ({ transform: [{ translateX: withTiming(rect.x, { duration: 380 }) }, { translateY: withTiming(rect.y, { duration: 380 }) }] }));
  return (
    <Animated.View style={[styles.tile, { width: rect.width, height: rect.height }, place]}>
      <Pressable
        style={styles.fill}
        accessibilityRole="button"
        accessibilityLabel={`${card.name}, ${subtitle(card)}, ${dollars(priceOf(card))}`}
        onPress={() => onOpen(at)}>
        <Animated.View style={[styles.fill, gone]}>
          <Image source={pictures[card.id][1]} style={styles.fill} contentFit="fill" priority="high" />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, labels]}>
          {card.chase ? (
            <View style={styles.chase}>
              <Text style={styles.chaseText}>{card.chase}</Text>
            </View>
          ) : null}
          <View style={styles.tag}>
            <Text style={styles.tagText}>{dollars(priceOf(card))}</Text>
          </View>
          {card.owned ? (
            <View style={styles.owned}>
              <Icon sf="checkmark" ion="checkmark" size={10.5} color="#fff" weight="bold" />
            </View>
          ) : null}
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const CHIPS: (Pick<IconProps, 'sf' | 'ion'> & { label: Sort; menu?: boolean })[] = [
  { label: 'Newest', sf: 'calendar.badge.clock', ion: 'calendar', menu: true },
  { label: 'Rarity', sf: 'sparkles', ion: 'sparkles', menu: true },
  { label: 'Chase', sf: 'flame.fill', ion: 'flame' },
  { label: 'Price', sf: 'dollarsign.circle', ion: 'cash-outline' },
];

function Chips({ sort, onSort, bottom }: { sort: Sort; onSort: (sort: Sort) => void; bottom: number }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.chips, { bottom }]} contentContainerStyle={styles.chipRow}>
      {CHIPS.map((c) => (
        <Glass key={c.label} interactive style={styles.chipGlass}>
          <Pressable
            style={styles.chip}
            accessibilityRole="button"
            accessibilityLabel={`Sort by ${c.label.toLowerCase()}`}
            accessibilityState={{ selected: sort === c.label }}
            onPress={() => onSort(c.label)}>
            <Icon sf={c.sf} ion={c.ion} size={16.5} color={sort === c.label ? '#1D5F86' : colors.ink} weight="medium" />
            <Text style={styles.chipText}>{c.label}</Text>
            {c.menu ? <Icon sf="chevron.down" ion="chevron-down" size={9.5} color="rgba(20,20,30,0.45)" weight="semibold" /> : null}
          </Pressable>
        </Glass>
      ))}
    </ScrollView>
  );
}

const TABS: (Pick<IconProps, 'sf' | 'ion'> & { label: string })[] = [
  { label: 'Discover', sf: 'sparkles.rectangle.stack.fill', ion: 'albums' },
  { label: 'Collection', sf: 'books.vertical.fill', ion: 'library' },
  { label: 'Scan', sf: 'camera.viewfinder', ion: 'scan' },
  { label: 'Market', sf: 'chart.line.uptrend.xyaxis', ion: 'trending-up' },
  { label: 'Search', sf: 'magnifyingglass', ion: 'search' },
];
const PILL = 88;

/** Only Discover has a screen behind it here; the others just take the highlight. */
function TabBar({ bottom }: { bottom: number }) {
  const { width: W } = useWindowDimensions();
  const [tab, setTab] = useState(0);
  const step = (W - 43 - 24) / TABS.length;
  const pill = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(Math.max(3, Math.min(W - 43 - PILL - 3, 13 + step * tab + (step - PILL) / 2)), { duration: 420, dampingRatio: 0.85 }) }],
  }));
  return (
    <Glass interactive style={[styles.tabs, { bottom }]}>
      <Animated.View style={[styles.pill, pill]} />
      {TABS.map((t, i) => (
        <Pressable key={t.label} style={styles.tab} accessibilityRole="tab" accessibilityLabel={t.label} accessibilityState={{ selected: tab === i }} onPress={() => setTab(i)}>
          <Icon sf={t.sf} ion={t.ion} size={26} color={tab === i ? colors.blue : colors.ink} weight="medium" />
          <Text style={[styles.tabText, tab === i && { color: colors.blue }]} numberOfLines={1}>
            {t.label}
          </Text>
        </Pressable>
      ))}
    </Glass>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.page },
  fill: { flex: 1 },
  tile: { position: 'absolute', left: 0, top: 0 },
  tag: { position: 'absolute', left: 5, bottom: 6, height: 19, borderRadius: 10, paddingHorizontal: 8, justifyContent: 'center', backgroundColor: 'rgba(244,244,246,0.93)' },
  tagText: { fontSize: 11.6, fontWeight: '600', color: '#1B1B1F', letterSpacing: 0.35 },
  owned: { position: 'absolute', right: 6, bottom: 6, width: 18.5, height: 18.5, borderRadius: 10, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  chase: { position: 'absolute', left: 4.5, top: 5, height: 19.5, borderRadius: 7, borderCurve: 'continuous', paddingHorizontal: 6, justifyContent: 'center', backgroundColor: 'rgba(38,33,33,0.9)' },
  chaseText: { fontSize: 10.8, fontWeight: '700', color: '#F2A45C' },
  chips: { position: 'absolute', left: 0, right: 0, height: 37, overflow: 'visible' },
  chipRow: { paddingHorizontal: 15.5, gap: 8 },
  chipGlass: { height: 37, borderRadius: 18.5 },
  chip: { height: 37, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', gap: 5.5 },
  chipText: { fontSize: 13.7, fontWeight: '600', color: '#15151A' },
  tabs: { position: 'absolute', left: 21.5, right: 21.5, height: 61.5, borderRadius: 31, flexDirection: 'row', paddingLeft: 13, paddingRight: 11 },
  pill: { position: 'absolute', left: 0, top: 3, width: PILL, bottom: 3, borderRadius: 28, backgroundColor: 'rgba(60,70,90,0.13)' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  tabText: { fontSize: 10.5, fontWeight: '600', color: colors.ink },
});
