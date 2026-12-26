import { Image } from 'expo-image';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View, type ViewInstance } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Avatar, Glass, Sparkle, TopBlur } from './bits';
import { me, sections, yourEvents, type Day, type LumaEvent } from './data';
import { clamp, lm, metrics, type Rect } from './theme';

type Props = {
  /** An event page is over the list: keep it out of VoiceOver's way. */
  hidden: boolean;
  /** Id of the event whose thumbnail is currently flying as a page's poster. */
  lifted: SharedValue<string>;
  registered: Set<string>;
  onOpen: (event: LumaEvent, from: Rect) => void;
};

/** A date row is about this tall; its label is "under the bar" once this much has passed. */
const DATE_ROW = 24;

/**
 * The Home tab: your events, then everything nearby grouped by day. The bar
 * has no title of its own. As a day's heading scrolls under it the wordmark
 * shrinks up and the day takes the line below, and each following heading
 * pushes the previous one out as it arrives.
 */
export function Home({ hidden, lifted, registered, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);
  // Where each day's heading sits in the list, measured as the list lays out.
  const tops = useSharedValue<number[]>([]);
  const measured = useRef<number[]>([]);

  const barBottom = insets.top + metrics.bar;
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });

  const setTop = (i: number, y: number) => {
    measured.current[i] = y;
    tops.set([...measured.current]);
  };

  // How far the first heading has gone under the bar: 0 untouched, 1 gone.
  const wordmark = useAnimatedStyle(() => {
    const first = tops.get()[0];
    const t = first === undefined ? 0 : clamp((scrollY.get() + barBottom - first + 4) / 26, 0, 1);
    return {
      transform: [{ translateY: -9 * t }, { scale: 1 - 0.18 * t }],
    };
  });

  return (
    <View style={styles.root} accessibilityElementsHidden={hidden} importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: barBottom + 16, paddingBottom: insets.bottom + 130 }}>
        <SectionTitle>Your Events</SectionTitle>
        <View style={styles.block}>
          {yourEvents.map((e, i) => (
            <Row key={e.id} event={e} lifted={lifted} going={e.status === 'Going' || registered.has(e.id)} onOpen={onOpen} line={i < yourEvents.length - 1} always />
          ))}
        </View>

        <SectionTitle>Your Calendars</SectionTitle>
        <Pressable style={styles.calendar} accessibilityRole="button" accessibilityLabel="Calendar">
          <Icon sf="lightbulb.max" ion="bulb-outline" size={46} color="#F2A23A" weight="medium" />
        </Pressable>

        <Text style={styles.picked}>Picked for You</Text>
        <Pressable style={styles.nearby} accessibilityRole="button" accessibilityLabel="Nearby">
          <Text style={styles.nearbyText}>Nearby</Text>
          <Icon sf="chevron.up.chevron.down" ion="chevron-expand" size={15} color={lm.textSecondary} weight="semibold" />
        </Pressable>

        {sections.map((s, i) => (
          <View key={s.day.label} onLayout={(e) => setTop(i, e.nativeEvent.layout.y)}>
            <DateLine day={s.day} style={styles.dateRow} size={18} />
            {s.events.map((e, j) => (
              <Row key={e.id} event={e} lifted={lifted} going={registered.has(e.id)} onOpen={onOpen} line={j < s.events.length - 1} />
            ))}
          </View>
        ))}
      </Animated.ScrollView>

      <TopBlur height={barBottom + 30} shade="rgba(0,0,0,0.8)" />

      <View style={[styles.bar, { top: insets.top }]} pointerEvents="box-none">
        <Pressable style={styles.me} accessibilityRole="button" accessibilityLabel="Profile">
          <Avatar name={me.name} size={metrics.button} />
        </Pressable>
        <View style={styles.titles} pointerEvents="none">
          <Animated.View style={[styles.wordmark, wordmark]}>
            <Text style={styles.luma}>luma</Text>
            <View style={styles.sparkle}>
              <Sparkle size={10} />
            </View>
          </Animated.View>
          {sections.map((s, i) => (
            <BarDate key={s.day.label} index={i} day={s.day} tops={tops} scrollY={scrollY} pin={barBottom} />
          ))}
        </View>
        <Glass style={styles.actions}>
          <Pressable style={styles.action} accessibilityRole="button" accessibilityLabel="Create event" hitSlop={4}>
            <Icon sf="plus" ion="add" size={21} color={lm.text} weight="medium" />
          </Pressable>
          <Pressable style={styles.action} accessibilityRole="button" accessibilityLabel="Notifications" hitSlop={4}>
            <Icon sf="bell" ion="notifications-outline" size={20} color={lm.text} weight="medium" />
            <View style={styles.unread} />
          </Pressable>
        </Glass>
      </View>
    </View>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <Pressable style={styles.sectionTitle} accessibilityRole="button" accessibilityLabel={children}>
      <Text style={styles.sectionText}>{children}</Text>
      <Icon sf="chevron.right" ion="chevron-forward" size={14} color={lm.textSecondary} weight="bold" />
    </Pressable>
  );
}

function DateLine({ day, size, style }: { day: Day; size: number; style?: object }) {
  return (
    <Text style={[styles.date, { fontSize: size }, style]} numberOfLines={1}>
      {day.label}
      <Text style={styles.weekday}> / {day.weekday}</Text>
    </Text>
  );
}

type BarDateProps = { index: number; day: Day; tops: SharedValue<number[]>; scrollY: SharedValue<number>; pin: number };

/**
 * One day's line in the bar. It is tied to the scroll position rather than
 * timed, so it comes in exactly as its heading disappears under the bar,
 * leaves as the next heading arrives, and runs backwards on the way up.
 */
function BarDate({ index, day, tops, scrollY, pin }: BarDateProps) {
  const style = useAnimatedStyle(() => {
    const all = tops.get();
    const top = all[index];
    if (top === undefined) return { opacity: 0 };
    const line = scrollY.get() + pin;
    const arrive = clamp((line - top - DATE_ROW * 0.5) / 16, 0, 1);
    const next = all[index + 1];
    const leave = next === undefined ? 0 : clamp((line - next + 34) / 22, 0, 1);
    return {
      opacity: arrive * (1 - leave),
      transform: [{ translateY: interpolate(arrive, [0, 1], [7, 0]) - 5 * leave }],
    };
  });
  return (
    <Animated.View style={[styles.barDate, style]}>
      <DateLine day={day} size={13.5} />
    </Animated.View>
  );
}

type RowProps = {
  event: LumaEvent;
  lifted: SharedValue<string>;
  going: boolean;
  onOpen: (event: LumaEvent, from: Rect) => void;
  line: boolean;
  /** "Your Events" always shows a day: its rows aren't under a date heading. */
  always?: boolean;
};

function Row({ event, lifted, going, onOpen, line, always = false }: RowProps) {
  const thumb = useRef<ViewInstance>(null);
  const [wraps, setWraps] = useState(event.title.length > 27);
  const id = event.id;
  // The thumbnail steps aside while the page's poster stands in for it.
  const hide = useAnimatedStyle(() => ({ opacity: lifted.get() === id ? 0 : 1 }));

  const open = () => {
    thumb.current?.measureInWindow((x, y, width, height) => onOpen(event, { x, y, width, height }));
  };
  const status = going ? 'Going' : event.status;
  const time = always ? `Saturday, ${event.time}` : event.time;

  return (
    <PressableScale onPress={open} scale={0.98} style={styles.row} accessibilityRole="button" accessibilityLabel={event.title}>
      <View>
        <View ref={thumb} collapsable={false} style={styles.thumbBox}>
          <Animated.View style={[styles.thumb, hide]}>
            <Image source={event.poster} style={StyleSheet.absoluteFill} contentFit="cover" transition={0} />
          </Animated.View>
        </View>
        {status ? (
          <View style={[styles.status, status === 'Going' ? styles.statusGoing : styles.statusInvited]}>
            <Text style={[styles.statusText, { color: status === 'Going' ? lm.going : lm.invited }]}>{status}</Text>
          </View>
        ) : null}
      </View>

      <View style={[styles.rowText, line && styles.rowLine]}>
        <View style={styles.byRow}>
          <Avatar name={event.hosts[0].name} size={15} org={event.hosts[0].org} />
          <Text style={styles.by} numberOfLines={1}>
            {event.by}
          </Text>
          {event.badge ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{event.badge}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.title} numberOfLines={2} onTextLayout={(e) => setWraps(e.nativeEvent.lines.length > 1)}>
          {event.title}
        </Text>
        <View style={wraps ? styles.metaInline : styles.metaStack}>
          <Meta sf="clock" ion="time-outline" text={time} />
          <Meta sf="mappin.and.ellipse" ion="location-outline" text={event.place} grow />
        </View>
      </View>
    </PressableScale>
  );
}

function Meta({ sf, ion, text, grow }: { sf: 'clock' | 'mappin.and.ellipse'; ion: 'time-outline' | 'location-outline'; text: string; grow?: boolean }) {
  return (
    <View style={[styles.meta, grow && styles.metaGrow]}>
      <Icon sf={sf} ion={ion} size={15} color={lm.textMuted} weight="medium" />
      <Text style={styles.metaText} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: lm.bg },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: metrics.bar,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: metrics.side,
  },
  me: { width: metrics.button, height: metrics.button, borderRadius: metrics.button / 2, overflow: 'hidden' },
  titles: { flex: 1, height: metrics.button, marginLeft: 10, justifyContent: 'center' },
  wordmark: { flexDirection: 'row', alignSelf: 'flex-start', transformOrigin: 'left center' },
  luma: { color: lm.text, fontSize: 27, fontWeight: '600', letterSpacing: -1.5, lineHeight: 32 },
  sparkle: { marginLeft: 1, marginTop: 3 },
  barDate: { position: 'absolute', left: 0, right: 0, top: 25 },
  actions: {
    width: 92,
    height: metrics.button,
    borderRadius: metrics.button / 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingHorizontal: 4,
  },
  action: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  unread: { position: 'absolute', right: 6, top: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: lm.red },

  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: metrics.side, marginBottom: 6 },
  sectionText: { color: lm.text, fontSize: 20, fontWeight: '600', letterSpacing: -0.4 },
  block: { marginBottom: 22 },
  calendar: {
    width: metrics.thumb,
    height: metrics.thumb,
    marginLeft: metrics.side,
    marginTop: 8,
    marginBottom: 34,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  picked: { color: lm.text, fontSize: 20, fontWeight: '600', letterSpacing: -0.4, paddingHorizontal: metrics.side },
  nearby: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: metrics.side, marginTop: 3, marginBottom: 18 },
  nearbyText: { color: lm.textSecondary, fontSize: 20, fontWeight: '500', letterSpacing: -0.4 },

  dateRow: { paddingHorizontal: metrics.side, height: DATE_ROW, marginTop: 6, marginBottom: 4 },
  date: { color: lm.text, fontWeight: '500', letterSpacing: -0.2 },
  weekday: { color: lm.textSecondary, fontWeight: '400' },

  row: { flexDirection: 'row', paddingLeft: metrics.side, paddingTop: 12 },
  thumbBox: { width: metrics.thumb, height: metrics.thumb },
  thumb: {
    flex: 1,
    borderRadius: metrics.thumbRadius,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#1B1B1E',
  },
  status: {
    alignSelf: 'center',
    marginTop: -13,
    paddingHorizontal: 8,
    height: 20,
    borderRadius: 7,
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: lm.bg,
  },
  statusGoing: { backgroundColor: lm.goingBg },
  statusInvited: { backgroundColor: lm.invitedBg },
  statusText: { fontSize: 11.5, fontWeight: '600' },
  rowText: { flex: 1, marginLeft: 14, paddingRight: metrics.side, paddingBottom: 16, minHeight: 104 },
  rowLine: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: lm.line },
  byRow: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 20 },
  by: { flex: 1, color: lm.textSecondary, fontSize: 13.5, fontWeight: '500' },
  badge: { paddingHorizontal: 6, height: 19, borderRadius: 5, justifyContent: 'center', backgroundColor: lm.warnBg },
  badgeText: { color: lm.warn, fontSize: 11.5, fontWeight: '600' },
  title: { color: lm.text, fontSize: 17, lineHeight: 22, fontWeight: '600', letterSpacing: -0.3, marginTop: 3 },
  metaInline: { flexDirection: 'row', gap: 14, marginTop: 6 },
  metaStack: { gap: 3, marginTop: 6 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaGrow: { flexShrink: 1 },
  metaText: { flexShrink: 1, color: lm.textSecondary, fontSize: 15, letterSpacing: -0.2 },
});
