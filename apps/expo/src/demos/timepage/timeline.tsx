import { memo, useCallback, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View, type FlatList } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnUI } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { RoundButton } from './buttons';
import { monthsOf, TODAY, when, type CalendarEvent, type Day, type Month } from './data';
import { band, clamp, metrics, smooth, tp } from './theme';

type Props = {
  days: Day[];
  day: Day | null;
  inside: boolean;
  zoom: SharedValue<number>;
  pivot: SharedValue<number>;
  late: SharedValue<number>;
  onPress: (day: Day) => void;
  /** `y` is the middle of the row on screen. */
  onOpen: (day: Day, y: number) => void;
};

const { rail: RAIL, row: ROW } = metrics;
const layout = (_: unknown, index: number) => ({ length: ROW, offset: ROW * index, index });
const keyOf = (d: Day) => d.key;
/**
 * iOS lays a blur along the top edge of a scroll view that reaches under the
 * status bar. The rows run clean to the top of the glass here, so the list
 * starts this far above it and takes the blur with it.
 */
const OVER = 140;
const RETURN = smooth(520);
const POP = smooth(340, 0.34);

function tick() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/**
 * The year as a column of bands with the days down a black rail. It carries
 * the far half of the zoom: the whole layer scales up about the open row,
 * which is what pushes the rail, the handle and the + off the screen, while
 * covers in the row's own colour rise over everything written on it.
 */
export function Timeline({ days, day, inside, zoom, pivot, late, onPress, onOpen }: Props) {
  const { height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const list = useAnimatedRef<FlatList<Day>>();
  const months = useMemo(() => monthsOf(days), [days]);

  const home = TODAY * ROW - insets.top + 2;
  const scrollY = useSharedValue(home);
  /** Non-zero while the chevron is carrying the list back to today. */
  const returning = useSharedValue(0);
  const target = useSharedValue(home);

  // Which way today is once it has left the screen: 1 below, -1 above.
  const side = useSharedValue(0);
  const facing = useSharedValue(1);
  const pop = useSharedValue(0);
  const held = useSharedValue(0);

  // `initialScrollIndex` can only put today against the top edge; nudge it
  // down to clear the island before anyone sees.
  const settled = useRef(false);
  /** They have opened a day, or gone looking for one. */
  const settle = () => {
    if (settled.current) return;
    settled.current = true;
    list.current?.scrollToOffset({ offset: home - OVER, animated: false });
  };

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.set(e.contentOffset.y + OVER);
    },
    onBeginDrag: () => {
      // A finger takes the list back at once.
      cancelAnimation(target);
      if (returning.get() && side.get() !== 0) pop.set(withSpring(1, POP));
      returning.set(0);
    },
  });

  useAnimatedReaction(
    () => (returning.get() ? target.get() : null),
    (y) => {
      if (y !== null) scrollTo(list, 0, y - OVER, false);
    },
  );

  useAnimatedReaction(
    () => {
      const y = TODAY * ROW + ROW / 2 - scrollY.get();
      return y > H * 0.79 ? 1 : y < 0 ? -1 : 0;
    },
    (now, was) => {
      if (now === was) return;
      side.set(now);
      if (now !== 0) {
        facing.set(now);
        pop.set(withSpring(1, POP));
      } else if (!returning.get()) {
        pop.set(withTiming(0, { duration: 180, easing: Easing.in(Easing.quad) }));
      }
    },
  );

  const back = () => {
    tick();
    scheduleOnUI(() => {
      'worklet';
      // Far away, skip the middle: start the run a couple of screens out.
      const from = scrollY.get();
      target.set(home + clamp(from - home, -H * 2.4, H * 2.4));
      returning.set(1);
      target.set(
        withSpring(home, RETURN, (done) => {
          if (!done) return;
          returning.set(0);
        }),
      );
      // It stays for the ride and goes as the list comes to rest.
      held.set(0);
      pop.set(withDelay(430, withTiming(0, { duration: 200, easing: Easing.in(Easing.quad) })));
    });
  };

  const open = useCallback(
    (d: Day) => {
      onOpen(d, clamp(d.index * ROW + ROW / 2 - scrollY.get(), ROW / 2, H - ROW / 2));
    },
    [H, onOpen, scrollY],
  );

  const layer = useAnimatedStyle(() => {
    const s = 1 + zoom.get();
    return { transform: [{ translateY: (pivot.get() - H / 2) * (1 - s) }, { scale: s }] };
  });
  const cover = useAnimatedStyle(() => ({
    opacity: 1 - Math.min(late.get(), interpolate(zoom.get(), [0.03, 0.46], [1, 0], 'clamp')),
  }));
  const chevron = useAnimatedStyle(() => ({
    opacity: clamp(pop.get() * 1.4, 0, 1) * interpolate(zoom.get(), [0, 0.3], [1, 0], 'clamp'),
    transform: [{ scale: Math.max(0.001, pop.get()) * (1 + 0.16 * held.get()) }, { rotate: facing.get() < 0 ? '180deg' : '0deg' }],
  }));

  const renderItem = useCallback(
    ({ item }: { item: Day }) => <Row day={item} onPress={onPress} onOpen={open} />,
    [onPress, open],
  );

  return (
    <Animated.View
      style={[styles.root, layer]}
      pointerEvents={inside ? 'none' : 'auto'}
      accessibilityElementsHidden={inside}
      importantForAccessibility={inside ? 'no-hide-descendants' : 'auto'}>
      <Animated.FlatList
        ref={list}
        data={days}
        renderItem={renderItem}
        keyExtractor={keyOf}
        getItemLayout={layout}
        initialScrollIndex={TODAY}
        onContentSizeChange={settle}
        initialNumToRender={12}
        windowSize={9}
        maxToRenderPerBatch={16}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={styles.list}
        contentInsetAdjustmentBehavior="never"
      />
      {months.map((m) => (
        <MonthLabel key={m.label} month={m} scrollY={scrollY} height={H} />
      ))}

      {/* From the gap under the day's events, which there always is. */}

      <Animated.View style={[styles.coverRail, cover]} pointerEvents="none" />
      <Animated.View style={[styles.coverPane, { backgroundColor: band(day?.index ?? TODAY) }, cover]} pointerEvents="none" />

      <View style={[styles.handle, { top: H / 2 - 18 }]} pointerEvents="none">
        <View style={styles.dot} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </View>
      <Animated.View style={[styles.chevronSlot, { bottom: insets.bottom + 80 }, chevron]}>
        <Pressable
          onPress={back}
          onPressIn={() => held.set(withSpring(1, smooth(220)))}
          onPressOut={() => held.set(withSpring(0, smooth(260)))}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Back to today"
          style={styles.chevron}>
          <Icon sf="chevron.compact.down" ion="chevron-down" size={24} color="#5B5344" weight="semibold" />
        </Pressable>
      </Animated.View>
      <View style={[styles.add, { bottom: insets.bottom + 9 }]}>
        <RoundButton sf="plus" ion="add" size={23} label="New event" />
      </View>
    </Animated.View>
  );
}

type RowProps = { day: Day; onPress: (day: Day) => void; onOpen: (day: Day) => void };

const Row = memo(function Row({ day, onPress, onOpen }: RowProps) {
  const [pressed, setPressed] = useState(false);
  const today = day.index === TODAY;
  return (
    <Pressable
      onPressIn={() => {
        setPressed(true);
        onPress(day);
      }}
      onPressOut={() => setPressed(false)}
      onPress={() => onOpen(day)}
      accessibilityRole="button"
      accessibilityLabel={`${day.weekday} ${day.date} ${day.monthName}, ${day.events.length || 'no'} events`}
      style={styles.row}>
      <View style={styles.railCell}>
        <View style={[styles.date, today && styles.today]}>
          <Text style={[styles.dayName, today && styles.todayText]}>{day.short}</Text>
          <Text style={[styles.dayNumber, today && styles.todayText]}>{day.date}</Text>
        </View>
      </View>
      <View style={[styles.band, { backgroundColor: pressed ? tp.pressed : band(day.index) }]}>
        {day.events.map((e) => (
          <EventLine key={e.id} event={e} />
        ))}
      </View>
    </Pressable>
  );
});

function EventLine({ event }: { event: CalendarEvent }) {
  if (event.todo) {
    return (
      <View style={styles.event}>
        <View style={styles.todo} />
        <Text style={styles.title} numberOfLines={1}>
          {event.title}
        </Text>
      </View>
    );
  }
  return (
    <View style={styles.event}>
      <View style={[styles.bar, { backgroundColor: event.color }]} />
      <View style={styles.eventText}>
        <Text style={styles.title} numberOfLines={1}>
          {event.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {when(event)}
          {event.place ? `   ${event.place}` : ''}
        </Text>
      </View>
    </View>
  );
}

/**
 * The month, running up the rail. It holds still at the middle of the screen
 * while its own days pass, and is carried off by the first or last of them,
 * so two labels never meet.
 */
function MonthLabel({ month, scrollY, height }: { month: Month; scrollY: SharedValue<number>; height: number }) {
  const style = useAnimatedStyle(() => {
    const y = scrollY.get();
    const top = month.first * ROW - y + ROW * 2.8;
    const bottom = (month.last + 1) * ROW - y - ROW * 3.9;
    const at = Math.max(top, Math.min(bottom, height * 0.465));
    return { opacity: at < -120 || at > height + 120 ? 0 : 1, transform: [{ translateY: at }, { rotate: '-90deg' }] };
  });
  return (
    <Animated.View style={[styles.month, style]} pointerEvents="none">
      <Text style={styles.monthText}>{month.label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, backgroundColor: tp.rail },
  list: { position: 'absolute', left: 0, right: 0, bottom: 0, top: -OVER },
  row: { height: ROW, flexDirection: 'row' },
  railCell: { width: RAIL, alignItems: 'center', justifyContent: 'center', paddingLeft: 17 },
  date: { width: 34, height: 65, borderRadius: 9, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  today: { backgroundColor: tp.pill },
  dayName: { color: tp.text, fontSize: 11.5, fontWeight: '400', letterSpacing: 0.3 },
  dayNumber: { color: tp.text, fontSize: 20, lineHeight: 23, fontWeight: '700', fontVariant: ['tabular-nums'] },
  todayText: { color: tp.pillText, fontWeight: '600' },
  band: { flex: 1, justifyContent: 'center', paddingLeft: 11, paddingRight: 34, gap: 9 },
  event: { flexDirection: 'row', alignItems: 'center' },
  bar: { width: 9, height: 25, borderRadius: 1.5 },
  todo: { width: 6, height: 6, marginHorizontal: 3, borderRadius: 1, borderWidth: 1, borderColor: 'rgba(241,238,230,0.35)' },
  eventText: { flex: 1, marginLeft: 10 },
  title: { color: tp.text, fontSize: 16, lineHeight: 20, fontWeight: '400', letterSpacing: -0.1 },
  meta: { color: tp.text, fontSize: 9.5, lineHeight: 12, letterSpacing: 0.35 },
  // Turned about its middle, which `translateY` puts at the wanted height.
  month: { position: 'absolute', left: 13 - 90, top: -8, width: 180, height: 16, alignItems: 'center', justifyContent: 'center' },
  monthText: {
    color: tp.month,
    fontSize: 11.5,
    fontWeight: '500',
    letterSpacing: 3,
  },
  coverRail: { position: 'absolute', left: 0, top: 0, bottom: 0, width: RAIL, backgroundColor: tp.rail },
  coverPane: { position: 'absolute', left: RAIL, top: 0, bottom: 0, right: 0 },
  handle: { position: 'absolute', right: 7, gap: 4.5 },
  dot: { width: 7.5, height: 7.5, borderRadius: 4, backgroundColor: tp.pill },
  chevronSlot: { position: 'absolute', alignSelf: 'center' },
  chevron: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: tp.pill,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 6px 16px rgba(0,0,0,0.18)',
  },
  add: { position: 'absolute', right: 35 },
});
