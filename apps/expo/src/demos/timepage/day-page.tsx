import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { RoundButton } from './buttons';
import { when, type CalendarEvent, type Day } from './data';
import { band, clamp, CLOSE, metrics, OPEN, smooth, TITLE_FONT, tp } from './theme';

type Props = {
  day: Day;
  inside: boolean;
  zoom: SharedValue<number>;
  pivot: SharedValue<number>;
  late: SharedValue<number>;
  onClosing: () => void;
};

/** The schedule opens at eight; the chevron unfolds the hours before it. */
const FIRST = 8;
const LAST = 24;
const { hour: HOUR } = metrics;
const FOLD = smooth(420);

function hourLabel(h: number) {
  return `${h % 12 || 12} ${h % 24 < 12 ? 'AM' : 'PM'}`;
}

function tick() {
  Haptics.selectionAsync();
}

/**
 * One day, and the near half of the zoom. The page is only ink: its colour
 * is the row underneath, grown to fill the screen, so nothing slides over
 * anything. Take hold of it to go back: swipe right, pull down or pinch, and
 * it shrinks towards its row under your finger.
 */
export function DayPage({ day, inside, zoom, pivot, late, onClosing }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [list, setList] = useState(false);

  const scrollY = useSharedValue(0);
  const pinching = useSharedValue(false);
  const speed = useSharedValue(0);
  const fold = useSharedValue(0);
  const view = useSharedValue(0);

  const shut = (velocity: number) => {
    'worklet';
    // The rail's ink waits for the zoom, then takes its time.
    late.set(Math.min(late.get(), interpolate(zoom.get(), [0.03, 0.46], [1, 0], 'clamp')));
    late.set(withDelay(130, withTiming(1, { duration: 360, easing: Easing.inOut(Easing.quad) })));
    // From the button the shrink gathers way first; out of a gesture it
    // carries on at the speed the finger left it.
    zoom.set(
      velocity === 0
        ? withTiming(0, { duration: 330, easing: Easing.bezier(0.38, 0, 0.24, 1) })
        : withSpring(0, { ...CLOSE, velocity }),
    );
    scheduleOnRN(onClosing);
  };
  const stay = (velocity: number) => {
    'worklet';
    zoom.set(withSpring(1, { ...OPEN, velocity }));
  };

  const pan = usePanGesture({
    activeOffsetX: 14,
    failOffsetX: -14,
    failOffsetY: [-16, 16],
    onUpdate: (e) => {
      'worklet';
      speed.set(-e.velocityX / W);
      zoom.set(1 - clamp(e.translationX / W, 0, 1) * 0.72);
    },
    onDeactivate: (e) => {
      'worklet';
      if (e.translationX + e.velocityX * 0.16 > W * 0.36) shut(Math.min(-0.01, speed.get()));
      else stay(speed.get());
    },
  });

  const pinch = usePinchGesture({
    onActivate: () => {
      'worklet';
      pinching.set(true);
    },
    onUpdate: (e) => {
      'worklet';
      zoom.set(clamp(1 - (1 - e.scale) * 1.5, 0.1, 1.06));
    },
    onDeactivate: () => {
      'worklet';
      if (zoom.get() < 0.72) shut(-0.01);
      else stay(0);
    },
    onFinalize: () => {
      'worklet';
      pinching.set(false);
    },
  });
  const gesture = useSimultaneousGestures(pan, pinch);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.set(e.contentOffset.y);
    },
    onEndDrag: (e) => {
      if (e.contentOffset.y < -64 && !pinching.get()) shut(-0.01);
    },
  });

  // Pulling past the top shrinks the page as well, without letting go of it.
  const near = useDerivedValue(() => zoom.get() - clamp(-scrollY.get() / 420, 0, 0.3) * zoom.get());

  const page = useAnimatedStyle(() => {
    const s = 0.5 + 0.5 * near.get();
    return {
      opacity: interpolate(zoom.get(), [0.06, 0.8], [0, 1], 'clamp'),
      transform: [{ translateY: (pivot.get() - H / 2) * (1 - s) }, { scale: s }],
    };
  });

  const early = useAnimatedStyle(() => ({
    height: FIRST * HOUR * fold.get() + 8,
    opacity: interpolate(fold.get(), [0.2, 1], [0, 1], 'clamp'),
  }));
  const arrow = useAnimatedStyle(() => ({ transform: [{ rotate: `${180 * fold.get()}deg` }] }));
  const hours = useAnimatedStyle(() => ({
    opacity: 1 - clamp(view.get() * 2, 0, 1),
    transform: [{ scale: 1 - 0.04 * view.get() }],
  }));
  const agenda = useAnimatedStyle(() => ({
    opacity: clamp(view.get() * 2 - 1, 0, 1),
    transform: [{ scale: 0.96 + 0.04 * view.get() }],
  }));

  const pick = (next: boolean) => {
    tick();
    setList(next);
    view.set(withTiming(next ? 1 : 0, { duration: 280, easing: Easing.inOut(Easing.quad) }));
  };

  // The same guard as the schedule row: a swipe back that began on an event is not a tap on it.
  const tapEvent = () => {
    if (zoom.get() >= 0.97) tick();
  };

  const allDay = day.events.filter((e) => e.start === undefined);
  const timed = day.events.filter((e) => e.start !== undefined);
  // The schedule is cut from the other band colour.
  const slot = band(day.index + 1);

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[styles.page, page]}
        pointerEvents={inside ? 'auto' : 'none'}
        accessibilityElementsHidden={!inside}
        importantForAccessibility={inside ? 'auto' : 'no-hide-descendants'}>
        <Animated.ScrollView
          onScroll={onScroll}
          scrollEventThrottle={16}
          alwaysBounceVertical
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={{ paddingTop: insets.top + 32, paddingBottom: insets.bottom + 90 }}>
          <Text style={styles.weekday}>{day.weekday}</Text>
          <Text style={styles.date}>
            {day.date} {day.monthName}
          </Text>

          {allDay.length > 0 ? (
            <View style={styles.allDay}>
              <Text style={styles.label}>ALL DAY</Text>
              <View style={styles.chips}>
                {allDay.map((e) => (
                  <Pressable key={e.id} haptic={false} onPress={tapEvent} style={styles.chip} accessibilityRole="button" accessibilityLabel={`${e.title}, ${when(e)}`}>
                    <View style={[styles.chipDot, { backgroundColor: e.todo ? tp.textSoft : e.color }]} />
                    <Text style={styles.chipText}>{e.title}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          <Pressable
            haptic={false}
            onPress={() => {
              // A swipe back that began on this row is not a tap on it.
              if (zoom.get() < 0.97) return;
              tick();
              fold.set(withSpring(fold.get() > 0.5 ? 0 : 1, FOLD));
            }}
            disabled={list}
            accessibilityRole="button"
            accessibilityLabel="Earlier hours"
            style={styles.scheduleRow}>
            <Text style={styles.label}>SCHEDULE</Text>
            <Animated.View style={[arrow, list && styles.gone]}>
              <Icon sf="chevron.up" ion="chevron-up" size={22} color={tp.pill} weight="semibold" />
            </Animated.View>
          </Pressable>

          <View>
            <Animated.View style={hours} pointerEvents={list ? 'none' : 'auto'}>
              <Animated.View style={[styles.early, early]}>
                <View style={styles.earlyInner}>
                  <Hours from={0} to={FIRST} slot={slot} events={timed} onTap={tapEvent} />
                </View>
              </Animated.View>
              <Hours from={FIRST} to={LAST} slot={slot} events={timed} onTap={tapEvent} />
            </Animated.View>
            <Animated.View style={[styles.agenda, agenda]} pointerEvents={list ? 'auto' : 'none'}>
              {day.events.length === 0 ? <Text style={styles.empty}>Nothing planned</Text> : null}
              {day.events.map((e) => (
                <Pressable
                  key={e.id}
                  haptic={false}
                  onPress={tapEvent}
                  style={[styles.agendaRow, { backgroundColor: slot }]}
                  accessibilityRole="button"
                  accessibilityLabel={`${e.title}, ${when(e)}`}>
                  <View style={[styles.agendaBar, { backgroundColor: e.color }]} />
                  <EventText event={e} />
                </Pressable>
              ))}
            </Animated.View>
          </View>
        </Animated.ScrollView>

        <View style={[styles.controls, { bottom: insets.bottom + 9 }]} pointerEvents="box-none">
          <RoundButton sf="arrow.left" ion="arrow-back" size={23} label="Back to the calendar" onPress={() => scheduleOnUI(shut, 0)} />
          <View style={styles.modes}>
            <Pressable onPress={() => pick(true)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Agenda" accessibilityState={{ selected: list }}>
              <Icon
                sf={list ? 'line.3.horizontal.decrease.circle.fill' : 'line.3.horizontal.decrease'}
                ion="filter"
                size={27}
                color={tp.pill}
                weight="semibold"
              />
            </Pressable>
            <Pressable onPress={() => pick(false)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Hours" accessibilityState={{ selected: !list }}>
              <Icon sf={list ? 'clock' : 'clock.fill'} ion={list ? 'time-outline' : 'time'} size={27} color={tp.pill} weight="semibold" />
            </Pressable>
          </View>
          <RoundButton sf="plus" ion="add" size={23} label="New event" />
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

type HoursProps = { from: number; to: number; slot: string; events: CalendarEvent[]; onTap: () => void };

function Hours({ from, to, slot, events, onTap }: HoursProps) {
  return (
    <View style={{ height: (to - from) * HOUR }}>
      {Array.from({ length: to - from }, (_, i) => (
        <View key={i} style={[styles.hour, { top: i * HOUR }]}>
          <Text style={styles.hourText}>{hourLabel(from + i)}</Text>
          <View style={[styles.slot, { backgroundColor: slot }]} />
        </View>
      ))}
      {events.map((e) => {
        const start = (e.start ?? 0) / 60;
        if (start < from || start >= to) return null;
        const length = ((e.end ?? 0) - (e.start ?? 0)) / 60;
        return (
          <Pressable
            key={e.id}
            haptic={false}
            onPress={onTap}
            style={[styles.block, { top: (start - from) * HOUR + 8, height: Math.max(38, length * HOUR - 6) }]}
            accessibilityRole="button"
            accessibilityLabel={`${e.title}, ${when(e)}`}>
            <View style={[styles.blockBar, { backgroundColor: e.color }]} />
            <EventText event={e} />
          </Pressable>
        );
      })}
    </View>
  );
}

function EventText({ event }: { event: CalendarEvent }) {
  return (
    <View style={styles.eventText}>
      <Text style={styles.eventTitle} numberOfLines={1}>
        {event.title}
      </Text>
      <Text style={styles.eventMeta} numberOfLines={1}>
        {when(event)}
        {event.place ? `   ${event.place}` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: StyleSheet.absoluteFill,
  weekday: { marginLeft: 23, color: tp.text, fontFamily: TITLE_FONT, fontSize: 35, lineHeight: 42, letterSpacing: 0.2 },
  date: { marginLeft: 24, color: tp.text, fontSize: 14.5, letterSpacing: 1, marginTop: -1 },
  label: { color: tp.text, fontSize: 11.5, letterSpacing: 1.1 },
  allDay: { marginTop: 41, marginLeft: 29 },
  chips: { gap: 8, marginTop: 11, alignItems: 'flex-start' },
  chip: {
    height: 32,
    borderRadius: 16,
    paddingLeft: 10,
    paddingRight: 25,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: tp.raised,
    boxShadow: '0 3px 8px rgba(30,24,10,0.12)',
  },
  chipDot: { width: 11, height: 16, borderRadius: 4 },
  chipText: { color: tp.text, fontSize: 16, letterSpacing: -0.1 },
  scheduleRow: { height: 44, marginTop: 24, marginLeft: 24, marginRight: 29, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  gone: { opacity: 0 },
  // Eight points of slack so the first label, which sits on its line, isn't cut.
  early: { overflow: 'hidden', marginTop: -8 },
  earlyInner: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  hour: { position: 'absolute', left: 0, right: 0, height: HOUR },
  hourText: { position: 'absolute', left: 0, width: 60, top: -6, textAlign: 'right', color: tp.text, fontSize: 12.5, letterSpacing: 0.1 },
  slot: { position: 'absolute', left: 71, right: 23, top: 4, bottom: 0, borderRadius: 9, borderCurve: 'continuous' },
  block: {
    position: 'absolute',
    left: 77,
    right: 29,
    flexDirection: 'row',
    borderRadius: 7,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: tp.raised,
  },
  blockBar: { width: 6 },
  eventText: { flex: 1, justifyContent: 'center', paddingHorizontal: 11, maxHeight: 44 },
  eventTitle: { color: tp.text, fontSize: 15.5, lineHeight: 19, letterSpacing: -0.1 },
  eventMeta: { color: tp.text, fontSize: 9.5, lineHeight: 12, letterSpacing: 0.35 },
  agenda: { position: 'absolute', left: 24, right: 24, top: 0, gap: 6 },
  agendaRow: { height: 60, borderRadius: 9, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', paddingLeft: 12 },
  agendaBar: { width: 9, height: 25, borderRadius: 1.5 },
  empty: { color: tp.textSoft, fontSize: 16, marginTop: 8 },
  controls: { position: 'absolute', left: 35, right: 35, flexDirection: 'row', justifyContent: 'space-between' },
  modes: {
    width: 134,
    height: metrics.button,
    borderRadius: metrics.button / 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 25,
    backgroundColor: tp.raised,
    boxShadow: '0 6px 14px rgba(30,24,10,0.22)',
  },
});
