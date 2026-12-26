import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { memo, useState } from 'react';
import { Linking, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, type useNativeGesture, type usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  useAnimatedProps,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type AnimatedRef,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';
import { cards, dollars, percent, PERIODS, seriesFor, type Card, type Period } from './data';
import { Chart, CHART_HEIGHT } from './chart';
import { useSettled, Veil } from './glass';
import { GradePanels, InfoPanels, MarketPanels, swapIn, swapOut } from './panels';
import type { Picture, CardId } from './pictures';
import { RollingPrice } from './rolling-price';
import { BAR, CARD_GAP, CARD_INSET, colors, PANEL_GAP, PANEL_MARGIN, RATIO } from './theme';
import { Wash } from './wash';

/** Scrolling down, the big card trails behind the page at this share of its speed... */
const LAG = 0.45;
/** ...shrinks by this much for every point... */
const SHRINK = 0.00038;
/** ...and is gone by here. */
const GONE = 590;

/** Where the big card sits, and where the scroll has taken it. */
export function useSlot() {
  const { width: W } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const width = W - CARD_INSET;
  const height = width * RATIO;
  const top = insets.top + BAR;
  const at = (scroll: number) => {
    'worklet';
    const s = Math.max(0, scroll);
    const scale = Math.max(0.6, 1 - s * SHRINK);
    return {
      x: (W - width * scale) / 2,
      y: top + (height * (1 - scale)) / 2 - scroll + s * LAG,
      width: width * scale,
      height: height * scale,
      opacity: interpolate(s, [0, GONE], [1, 0], 'clamp'),
      scale,
    };
  };
  return { width, height, top, pitch: width + CARD_GAP, at };
}

type Props = {
  order: number[];
  /** The place you are on. */
  at: number;
  open: boolean;
  picture: (id: CardId) => Picture;
  shares: SharedValue<number[]>;
  shown: SharedValue<number>;
  scrollY: SharedValue<number>;
  /** The place whose card is in the air, so that its slot here stays empty. */
  flying: SharedValue<number>;
  /** On the way back to the grid: the card's neighbours go at once. */
  leaving: SharedValue<boolean>;
  scroller: AnimatedRef<Animated.ScrollView>;
  pager: AnimatedRef<Animated.ScrollView>;
  pagerX: SharedValue<number>;
  /** A finger has pulled the card off the page. */
  held: SharedValue<boolean>;
  scroll: ReturnType<typeof useNativeGesture>;
  pull: ReturnType<typeof usePanGesture>;
  /** A new card crossed the middle. Runs on the UI thread. */
  onCross: (at: number) => void;
  onEnlarge: () => void;
};

export const Page = memo(function Page({ order, at, open, picture, shares, shown, scrollY, flying, leaving, scroller, pager, pagerX, held, scroll, pull, onCross, onEnlarge }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const slot = useSlot();
  const card = cards[order[at]];
  const [segment, setSegment] = useState<Segment>('Market');
  // Only for the first draw: a prop that kept up with `at` would tug at the scroll in mid-swipe.
  const [start] = useState({ x: at * slot.pitch, y: 0 });
  const current = useSharedValue(at);
  const resting = useSharedValue(1);

  const onScroll = useAnimatedScrollHandler((e) => scrollY.set(e.contentOffset.y));
  const onPage = useAnimatedScrollHandler({
    onBeginDrag: () => {
      resting.set(withTiming(0, { duration: 140 }));
    },
    onScroll: (e) => {
      pagerX.set(e.contentOffset.x);
      const next = Math.min(order.length - 1, Math.max(0, Math.round(e.contentOffset.x / slot.pitch)));
      if (next === current.get()) return;
      current.set(next);
      // As it crosses the middle, not when the scroll ends: caught by the next swipe, it never would.
      onCross(next);
    },
    onEndDrag: () => {
      resting.set(withDelay(1200, withTiming(1, { duration: 200 })));
    },
    onMomentumEnd: () => {
      resting.set(withDelay(250, withTiming(1, { duration: 200 })));
    },
  });

  // At the top a pull takes the card along, so the page itself doesn't give there.
  const still = useAnimatedProps(() => ({ scrollEnabled: !held.get(), bounces: scrollY.get() > 24 }));
  const root = useAnimatedStyle(() => ({ opacity: shown.get() }));
  const trail = useAnimatedStyle(() => {
    const s = slot.at(scrollY.get());
    return { opacity: s.opacity, transform: [{ translateY: Math.max(0, scrollY.get()) * LAG }, { scale: s.scale }] };
  });
  const enlarge = useAnimatedStyle(() => ({ opacity: flying.get() >= 0 ? 0 : resting.get() * interpolate(scrollY.get(), [10, 70], [1, 0], 'clamp') }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, root]} pointerEvents={open ? 'auto' : 'none'} accessibilityElementsHidden={!open}>
      <Wash shares={shares} />
      <GestureDetector gesture={pull}>
        <View style={styles.fill} collapsable={false}>
          <GestureDetector gesture={scroll}>
            <Animated.ScrollView
              ref={scroller}
              animatedProps={still}
              onScroll={onScroll}
              scrollEventThrottle={16}
              contentInsetAdjustmentBehavior="never"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingTop: slot.top, paddingBottom: Math.max(insets.bottom, 20) + 70 }}>
              <Animated.View style={[{ height: slot.height }, trail]}>
                <Animated.ScrollView
                  ref={pager}
                  horizontal
                  onScroll={onPage}
                  scrollEventThrottle={16}
                  snapToInterval={slot.pitch}
                  disableIntervalMomentum
                  decelerationRate="fast"
                  showsHorizontalScrollIndicator={false}
                  contentOffset={start}
                  style={styles.pager}
                  contentContainerStyle={{ paddingHorizontal: CARD_INSET / 2, gap: CARD_GAP }}>
                  {order.map((c, i) => (
                    <BigCard key={cards[c].id} card={cards[c]} index={i} width={slot.width} height={slot.height} source={picture(cards[c].id)} flying={flying} leaving={leaving} />
                  ))}
                </Animated.ScrollView>
                <Animated.View style={[styles.enlarge, { right: CARD_INSET / 2 + 7 }, enlarge]}>
                  <Pressable style={styles.enlargeButton} hitSlop={6} accessibilityRole="button" accessibilityLabel="Enlarge card" onPress={onEnlarge}>
                    <Icon sf="arrow.up.left.and.arrow.down.right" ion="expand" size={18} color="rgba(255,255,255,0.95)" weight="medium" />
                  </Pressable>
                </Animated.View>
              </Animated.View>

              <Segments value={segment} onChange={setSegment} />

              <Animated.View key={segment} entering={swapIn} exiting={swapOut} style={styles.panels}>
                {segment === 'Market' ? <Market key="market" card={card} live={open} width={W - PANEL_MARGIN * 2} /> : null}
                {segment === 'Grade' ? <GradePanels card={card} /> : null}
                {segment === 'Info' ? <InfoPanels card={card} /> : null}
              </Animated.View>
            </Animated.ScrollView>
          </GestureDetector>
        </View>
      </GestureDetector>
      <Veil height={insets.top + BAR} strength={0.88} blur={8}>
        <View style={{ height: insets.top + BAR, overflow: 'hidden' }}>
          <Wash shares={shares} style={[styles.veilWash, { height: H }]} />
        </View>
      </Veil>
    </Animated.View>
  );
});

type BigCardProps = { card: Card; index: number; width: number; height: number; source: Picture; flying: SharedValue<number>; leaving: SharedValue<boolean> };

const BigCard = memo(function BigCard({ card, index, width, height, source, flying, leaving }: BigCardProps) {
  const style = useAnimatedStyle(() => ({ opacity: leaving.get() || flying.get() === index ? 0 : 1 }));
  return (
    <Animated.View style={[{ width, height }, style]} accessible accessibilityRole="image" accessibilityLabel={`${card.name} card`}>
      <Image source={source} style={styles.fill} contentFit="fill" priority="high" />
    </Animated.View>
  );
});

type Segment = 'Market' | 'Grade' | 'Info';
const SEGMENTS: { label: Segment; x: number; width: number }[] = [
  { label: 'Market', x: 8, width: 85 },
  { label: 'Grade', x: 101, width: 78 },
  { label: 'Info', x: 187.5, width: 61 },
];

function Segments({ value, onChange }: { value: Segment; onChange: (s: Segment) => void }) {
  const settled = useSettled();
  const { x, width } = SEGMENTS.find((s) => s.label === value)!;
  const thumb = useAnimatedStyle(() => ({ left: withSpring(x, THUMB), width: withSpring(width, THUMB) }));
  return (
    <View style={styles.segments}>
      {/* A blur rather than glass, which doesn't come back once something above it has been faded. The card slides under this. */}
      <View style={[styles.segmentsGlass, styles.segmentsClip]}>{settled ? <BlurView intensity={26} tint="light" style={StyleSheet.absoluteFill} /> : null}</View>
      <View style={[styles.segmentsGlass, styles.segmentsRim]} />
      <Animated.View style={[styles.thumb, thumb]} />
      {SEGMENTS.map((s) => (
        <Pressable
          key={s.label}
          style={[styles.segment, { left: s.x, width: s.width }]}
          accessibilityRole="tab"
          accessibilityLabel={s.label}
          accessibilityState={{ selected: s.label === value }}
          onPress={() => onChange(s.label)}>
          <Text style={[styles.segmentText, s.label === value && styles.segmentOn]}>{s.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
const THUMB = { duration: 380, dampingRatio: 0.86 } as const;

const PERIOD_X: Record<Period, number> = { Week: 216.5, '1M': 271, Max: 321.5 };

function Market({ card, live, width }: { card: Card; live: boolean; width: number }) {
  const settled = useSettled();
  const [period, setPeriod] = useState<Period>('1M');
  // Remembers which card it was picked on, so the next card starts on its own usual finish.
  const [picked, setPicked] = useState<{ id: string; finish: number } | null>(null);
  const [day, setDay] = useState<number | null>(null);
  const finish = picked?.id === card.id ? picked.finish : card.main;
  const series = seriesFor(card, finish, period);
  const price = day === null ? series.price : series.days[Math.min(day, series.days.length - 1)];
  const change = day === null ? series.change : (price / series.days[0] - 1) * 100;
  const right = width - 363;

  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: withSpring(right + PERIOD_X[period] - 21.75, THUMB) }] }));
  const scrub = (d: number | null) => {
    if (d !== null) Haptics.selectionAsync();
    setDay(d);
  };

  return (
    <>
      <View style={[styles.price, { width }]}>
        {/* The big card slides under this panel, so it blurs what is behind it. */}
        {settled ? <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} /> : null}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: settled ? 'rgba(255,255,255,0.6)' : colors.panel }]} />
        <View style={styles.roll} accessible accessibilityLabel={`${dollars(price)}, ${percent(change)}`}>
          <RollingPrice price={dollars(price)} change={percent(change)} up={change >= 0} width={190} />
        </View>
        <Animated.View style={[styles.periodPill, pill]} />
        {PERIODS.map((p) => (
          <Pressable
            key={p}
            style={[styles.period, { left: right + PERIOD_X[p] - 25 }]}
            accessibilityRole="tab"
            accessibilityLabel={p === '1M' ? 'One month' : p}
            accessibilityState={{ selected: p === period }}
            onPress={() => setPeriod(p)}>
            <Text style={[styles.periodText, p === period && { color: colors.ink }]}>{p}</Text>
          </Pressable>
        ))}
        <View style={styles.lock}>
          <Icon sf="lock.fill" ion="lock-closed" size={9.5} color={colors.ink} />
        </View>

        <Animated.View key={card.id} entering={live ? FINISH_IN : undefined} exiting={live ? FINISH_OUT : undefined} style={styles.finishes}>
          {card.finishes.length === 1 ? (
            <Text style={styles.onlyFinish}>{card.finishes[0].name}</Text>
          ) : (
            card.finishes.map((f, i) => (
              <Pressable
                key={f.name}
                style={[styles.finish, i === finish && styles.finishOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: i === finish }}
                onPress={() => setPicked({ id: card.id, finish: i })}>
                <Text style={[styles.finishText, i === finish && { color: colors.blue }]}>{f.name}</Text>
              </Pressable>
            ))
          )}
        </Animated.View>

        <View style={styles.chart}>
          <Chart series={series} period={period} width={width} live={live} onScrub={scrub} />
        </View>
      </View>
      <MarketPanels
        card={card}
        series={seriesFor(card, finish, '1M')}
        finish={finish}
        onAllSales={() =>
          Linking.openURL(`https://www.ebay.com/sch/i.html?LH_Sold=1&_nkw=${encodeURIComponent(`${card.name} ${card.set} ${card.number}`)}`).catch(() => {})
        }
      />
    </>
  );
}

const FINISH_IN = swapIn.duration(300).delay(0);
const FINISH_OUT = swapOut.duration(260);

const styles = StyleSheet.create({
  fill: { flex: 1 },
  pager: { overflow: 'visible' },
  enlarge: { position: 'absolute', top: 10 },
  enlargeButton: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(200,192,210,0.86)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.45)' },
  segments: { alignSelf: 'center', marginTop: 15, marginBottom: 10.5, width: 256.5, height: 52.5 },
  segmentsGlass: { ...StyleSheet.absoluteFill, borderRadius: 26.3 },
  segmentsClip: { overflow: 'hidden' },
  segmentsRim: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.62)', backgroundColor: 'rgba(248,238,255,0.4)' },
  thumb: { position: 'absolute', top: 8, height: 36.5, borderRadius: 18.3, backgroundColor: 'rgba(110,104,112,0.3)' },
  segment: { position: 'absolute', top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  segmentText: { fontSize: 16, fontWeight: '500', color: 'rgba(40,30,60,0.6)' },
  segmentOn: { color: '#fff', fontWeight: '600' },
  panels: { gap: PANEL_GAP },
  price: { alignSelf: 'center', height: 325, borderRadius: 22, borderCurve: 'continuous', overflow: 'hidden' },
  roll: { position: 'absolute', left: 16, top: 17 },
  periodPill: { position: 'absolute', left: 0, top: 18.5, width: 43.5, height: 27, borderRadius: 13.5, backgroundColor: 'rgba(255,255,255,0.45)', borderWidth: 1, borderColor: 'rgba(60,50,80,0.12)' },
  period: { position: 'absolute', top: 12, width: 50, height: 40, alignItems: 'center', justifyContent: 'center' },
  periodText: { fontSize: 13.5, fontWeight: '500', color: 'rgba(30,24,40,0.72)' },
  lock: { position: 'absolute', right: 15, top: 12 },
  finishes: { position: 'absolute', left: 16, top: 63.5, flexDirection: 'row', gap: 9 },
  finish: { height: 26, borderRadius: 13, paddingHorizontal: 11.5, justifyContent: 'center', backgroundColor: 'rgba(110,100,120,0.15)' },
  finishOn: { backgroundColor: 'rgba(70,165,225,0.27)' },
  finishText: { fontSize: 13, fontWeight: '600', color: 'rgba(40,34,52,0.55)' },
  onlyFinish: { fontSize: 13, lineHeight: 16, marginTop: -2, fontWeight: '500', color: colors.soft },
  chart: { position: 'absolute', left: 0, bottom: 0, height: CHART_HEIGHT },
  veilWash: { bottom: undefined },
});
