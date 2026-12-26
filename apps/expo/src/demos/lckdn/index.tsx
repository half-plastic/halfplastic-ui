import { IBMPlexMono_400Regular } from '@expo-google-fonts/ibm-plex-mono/400Regular';
import { IBMPlexMono_500Medium } from '@expo-google-fonts/ibm-plex-mono/500Medium';
import { IBMPlexMono_700Bold } from '@expo-google-fonts/ibm-plex-mono/700Bold';
import { BlurView } from 'expo-blur';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import type { SFSymbol } from 'expo-symbols';
import { useState, type ComponentProps } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Hint } from '@/components/hint';
import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { DAYS, dollars, duration, LAST_DAY, MONTHS } from './data';
import { MonthGrid } from './dots';
import { Receipt } from './receipt';
import { COL_PITCH, GRID_TOP, lk, MODE_MS, mono, ROW_PITCH, ROWS, SHEET_SIDE, SHEET_TOP } from './theme';

type Mode = 'time' | 'invested';
type Ion = ComponentProps<typeof Icon>['ion'];

const PAGE = { duration: 480, dampingRatio: 0.92 } as const;
const SHEET = { duration: 460, dampingRatio: 0.9 } as const;
/** Space between one day's receipt and the next while swiping the sheet. */
const DAY_GAP = 22;
/** How long a finger must rest on the dots before it starts scrubbing them. */
const HOLD_MS = 190;
/** The dots' touch area starts this far above the first row's centres. */
const GRID_PAD = 30;

const NOW = MONTHS.length - 1;
/** The day that gets pointed at: an early one, under the empty stretch beside the switch. */
const EXAMPLE = MONTHS[NOW].days.find((d) => d.row === 1 && d.col > 1 && d.minutes !== null) ?? MONTHS[NOW].days[0];
const CELLS = MONTHS.map((m) => m.cells);
const FUTURE = DAYS.map((d) => d.future);
const TABS: { label: string; sf: SFSymbol; ion: Ion }[] = [
  { label: 'today', sf: 'square.on.square', ion: 'copy-outline' },
  { label: 'stat', sf: 'smallcircle.filled.circle.fill', ion: 'radio-button-on' },
  { label: 'settings', sf: 'moon.stars', ion: 'moon-outline' },
];

function tick() {
  Haptics.selectionAsync();
}
function thud() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/** A day's receipt, as one page of the sheet's sideways pager. */
function DayPage({ index, invested, dayPos, pitch }: { index: number; invested: boolean; dayPos: SharedValue<number>; pitch: number }) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: (index - dayPos.get()) * pitch }],
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Receipt day={DAYS[index]} invested={invested} />
    </Animated.View>
  );
}

/**
 * LCKDN's stat screen: an app that charges you for time wasted on social
 * media and invests the money. A calendar of dots you can read two ways,
 * scrub with a held finger, and open a day of, as a receipt in a sheet.
 */
export function LckdnScreen() {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const T = insets.top - 59;
  const [loaded] = useFonts({ IBMPlexMono_400Regular, IBMPlexMono_500Medium, IBMPlexMono_700Bold });

  const [month, setMonth] = useState(MONTHS.length - 1);
  const [mode, setMode] = useState<Mode>('time');
  const [hovered, setHovered] = useState<number | null>(null);
  /** The day the sheet is on; null when it is away. */
  const [sheetDay, setSheetDay] = useState<number | null>(null);
  const [found, setFound] = useState(false);

  const page = useSharedValue(MONTHS.length - 1);
  const modeV = useSharedValue(0);
  const hover = useSharedValue(-1);
  const closedY = H + 24;
  const fullY = insets.top + 6;
  const sheetY = useSharedValue(closedY);
  const dayPos = useSharedValue(0);

  // --- the dots: tap a day, swipe the month, or hold and scrub -------------
  const startPage = useSharedValue(0);
  /** 0 undecided, 1 swiping months, 2 scrubbing, 3 neither. */
  const kind = useSharedValue(0);
  const hold = useSharedValue(0);
  const under = useSharedValue(-1);
  /** The finger's sideways speed; the end-of-touch event doesn't carry one. */
  const speed = useSharedValue(0);

  const gridY = T + GRID_TOP;
  const hit = (x: number, y: number) => {
    'worklet';
    const col = Math.round((x - W / 2) / COL_PITCH + 3);
    const row = Math.round((y - GRID_PAD) / ROW_PITCH);
    if (col < 0 || col > 6 || row < 0 || row >= ROWS) return -1;
    const i = CELLS[Math.round(page.get())][row * 7 + col];
    return i >= 0 && !FUTURE[i] ? i : -1;
  };

  const goTo = (target: number) => {
    'worklet';
    page.set(withSpring(target, PAGE));
    scheduleOnRN(setMonth, target);
  };
  const step = (by: number) => {
    const target = month + by;
    if (target < 0 || target >= MONTHS.length) return;
    tick();
    setMonth(target);
    page.set(withSpring(target, PAGE));
  };

  const openDay = (index: number) => {
    thud();
    setFound(true);
    setSheetDay(index);
    dayPos.set(index);
    sheetY.set(withSpring(T + SHEET_TOP[mode], SHEET));
  };
  const gone = () => setSheetDay(null);
  const closeSheet = () => {
    sheetY.set(
      withTiming(closedY, { duration: 300, easing: Easing.in(Easing.quad) }, (done) => {
        if (done) scheduleOnRN(gone);
      }),
    );
  };

  const dots = usePanGesture({
    maxPointers: 1,
    minDistance: 0,
    onBegin: (e) => {
      'worklet';
      kind.set(0);
      speed.set(0);
      startPage.set(page.get());
      under.set(hit(e.x, e.y));
      // Rest a finger on the dots and it starts picking days out.
      hold.set(0);
      hold.set(
        withDelay(
          HOLD_MS,
          withTiming(1, { duration: 1 }, (done) => {
            if (!done || kind.get() !== 0) return;
            kind.set(2);
            hover.set(under.get());
            scheduleOnRN(setHovered, under.get() < 0 ? null : under.get());
            scheduleOnRN(tick);
          }),
        ),
      );
    },
    onUpdate: (e) => {
      'worklet';
      if (kind.get() === 0 && Math.max(Math.abs(e.translationX), Math.abs(e.translationY)) > 10) {
        cancelAnimation(hold);
        kind.set(Math.abs(e.translationX) > Math.abs(e.translationY) ? 1 : 3);
      }
      if (kind.get() === 1) {
        speed.set(e.velocityX);
        let p = startPage.get() - e.translationX / W;
        const last = MONTHS.length - 1;
        if (p < 0) p *= 0.3;
        else if (p > last) p = last + (p - last) * 0.3;
        page.set(p);
      } else if (kind.get() === 2) {
        const now = hit(e.x, e.y);
        if (now >= 0 && now !== hover.get()) {
          hover.set(now);
          scheduleOnRN(setHovered, now);
          scheduleOnRN(tick);
        }
      }
    },
    onFinalize: () => {
      'worklet';
      cancelAnimation(hold);
      if (kind.get() === 2) {
        hover.set(-1);
        scheduleOnRN(setHovered, null);
      } else if (kind.get() === 1) {
        const from = Math.round(startPage.get());
        const flicked = Math.round(page.get() - (speed.get() * 0.18) / W);
        const target = Math.min(MONTHS.length - 1, Math.max(0, Math.min(from + 1, Math.max(from - 1, flicked))));
        if (target !== from) scheduleOnRN(tick);
        goTo(target);
      } else if (kind.get() === 0 && under.get() >= 0) {
        scheduleOnRN(openDay, under.get());
      }
    },
  });

  // --- the sheet: drag it up, down and away, or sideways to the next day ----
  const sheetW = W - 2 * SHEET_SIDE;
  const dayPitch = sheetW + DAY_GAP;
  const restY = T + SHEET_TOP[mode];
  const startY = useSharedValue(0);
  const startDay = useSharedValue(0);
  /** 0 undecided, 1 sideways, 2 up and down. */
  const axis = useSharedValue(0);

  const settleDay = (target: number) => {
    setSheetDay(target);
    // The calendar behind follows the sheet into the next month.
    const m = DAYS[target].month;
    if (m !== month) {
      setMonth(m);
      page.set(withSpring(m, PAGE));
    }
  };

  const drag = usePanGesture({
    maxPointers: 1,
    minDistance: 8,
    onBegin: () => {
      'worklet';
      axis.set(0);
      startY.set(sheetY.get());
      startDay.set(Math.round(dayPos.get()));
    },
    onUpdate: (e) => {
      'worklet';
      if (axis.get() === 0) axis.set(Math.abs(e.translationX) > Math.abs(e.translationY) ? 1 : 2);
      if (axis.get() === 1) {
        let p = startDay.get() - e.translationX / dayPitch;
        if (p < 0) p *= 0.3;
        else if (p > LAST_DAY) p = LAST_DAY + (p - LAST_DAY) * 0.3;
        dayPos.set(p);
      } else {
        const y = startY.get() + e.translationY;
        sheetY.set(y < fullY ? fullY + (y - fullY) * 0.2 : y);
      }
    },
    onDeactivate: (e) => {
      'worklet';
      if (axis.get() === 1) {
        const from = startDay.get();
        const flicked = Math.round(dayPos.get() - (e.velocityX * 0.16) / dayPitch);
        const target = Math.min(LAST_DAY, Math.max(0, Math.min(from + 1, Math.max(from - 1, flicked))));
        dayPos.set(withSpring(target, PAGE));
        if (target !== from) {
          scheduleOnRN(tick);
          scheduleOnRN(settleDay, target);
        }
        return;
      }
      const y = sheetY.get();
      if (e.velocityY > 800 || y > restY + 110) {
        sheetY.set(
          withTiming(closedY, { duration: 260 }, (done) => {
            if (done) scheduleOnRN(gone);
          }),
        );
      } else if (e.velocityY < -500 || y < (restY + fullY) / 2) {
        sheetY.set(withSpring(fullY, SHEET));
      } else {
        sheetY.set(withSpring(restY, SHEET));
      }
    },
  });

  const flip = (next: Mode) => {
    if (next === mode) return;
    tick();
    setMode(next);
    modeV.set(withTiming(next === 'invested' ? 1 : 0, { duration: MODE_MS, easing: Easing.inOut(Easing.cubic) }));
  };

  const thumb = useAnimatedStyle(() => ({
    left: interpolate(modeV.get(), [0, 1], [2, 68]),
    width: interpolate(modeV.get(), [0, 1], [62, 92]),
  }));
  const dim = useAnimatedStyle(() => ({
    opacity: interpolate(sheetY.get(), [T + SHEET_TOP.invested, closedY], [0.24, 0], 'clamp'),
  }));
  const sheet = useAnimatedStyle(() => ({ top: sheetY.get() }));

  if (!loaded) return <View style={styles.page} />;

  const invested = mode === 'invested';
  const shown = MONTHS[month];
  const day = hovered === null ? null : DAYS[hovered];
  const title = day ? day.short : shown.title;

  return (
    <View style={styles.page}>
      <StatusBar style="dark" />

      <Text style={[styles.screen, { top: T + 82 }]}>stat</Text>
      <View style={[styles.hero, { top: T + 138 }]}>
        <Text style={[styles.heroText, styles.heroBlue]}>424h 44m</Text>
        <Text style={styles.heroText}>or 1699 coffee{'\n'}breaks wasted.</Text>
      </View>
      <View style={[styles.rule, { top: T + 324 }]} />

      <View style={[styles.summary, { top: T + 367 }]}>
        <Text style={styles.month}>{title}</Text>
        {day ? (
          <Text style={styles.figure}>
            {invested ? `${dollars(day.invested)} invested` : day.minutes === null ? 'nothing tracked' : `${duration(day.minutes)}+`}
          </Text>
        ) : invested ? (
          <Text style={styles.figure}>{`${dollars(shown.invested)} invested`}</Text>
        ) : (
          <>
            <Text style={styles.figure}>
              {`${duration(shown.minutes)} `}
              <Text style={styles.red}>{`(${duration(shown.over)} over limit)`}</Text>
            </Text>
            <Text style={styles.figure}>{dollars(shown.charged)}</Text>
          </>
        )}
      </View>
      <View style={[styles.arrows, { top: T + 363 }]}>
        <Pressable onPress={() => step(-1)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Previous month">
          <Icon sf="chevron.left" ion="chevron-back" size={15} color={month > 0 ? lk.ink : lk.faint} weight="medium" />
        </Pressable>
        <Pressable onPress={() => step(1)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Next month">
          <Icon
            sf="chevron.right"
            ion="chevron-forward"
            size={15}
            color={month < MONTHS.length - 1 ? lk.ink : lk.faint}
            weight="medium"
          />
        </Pressable>
      </View>

      <View style={[styles.toggle, { top: T + 467 }]}>
        <Animated.View style={[styles.thumb, thumb]} />
        <Pressable style={styles.option} onPress={() => flip('time')} accessibilityRole="button">
          <Text style={styles.optionText}>time</Text>
        </Pressable>
        <Pressable style={[styles.option, styles.optionWide]} onPress={() => flip('invested')} accessibilityRole="button">
          <Text style={styles.optionText}>invested</Text>
        </Pressable>
      </View>

      {MONTHS.map((m) => (
        <MonthPage key={m.index} index={m.index} page={page} width={W}>
          <MonthGrid month={m} width={W} top={gridY} mode={modeV} hover={hover} />
        </MonthPage>
      ))}
      <GestureDetector gesture={dots}>
        <View style={[styles.touch, { top: gridY - GRID_PAD, height: (ROWS - 1) * ROW_PITCH + 2 * GRID_PAD }]} />
      </GestureDetector>

      <Hint
        show={!found && month === NOW && hovered === null}
        at={{ x: W / 2 + (EXAMPLE.col - 3) * COL_PITCH, y: gridY + EXAMPLE.row * ROW_PITCH - 20 }}
        words={{ x: -42, y: -78 }}
        text="tap a day"
      />

      <View style={[styles.tabs, { bottom: Math.max(insets.bottom - 16, 12) }]}>
        {TABS.map((tab, i) => (
          <Pressable
            key={tab.label}
            style={[styles.tab, i === 1 && styles.tabOn]}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: i === 1 }}>
            <Icon sf={tab.sf} ion={tab.ion} size={25} color={i === 1 ? lk.blue : lk.ink} />
            <Text style={[styles.tabText, i === 1 && styles.tabTextOn]}>{tab.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* the day sheet */}
      <Animated.View style={[styles.dim, dim]} pointerEvents={sheetDay === null ? 'none' : 'auto'}>
        <Pressable haptic={false} style={styles.fill} onPress={closeSheet} accessibilityLabel="Close" />
      </Animated.View>
      {sheetDay === null ? null : (
        <GestureDetector gesture={drag}>
          <Animated.View style={[styles.sheet, { left: SHEET_SIDE, right: SHEET_SIDE }, sheet]}>
            <BlurView intensity={36} tint="light" style={StyleSheet.absoluteFill} />
            <View style={styles.sheetTint} />
            <View style={styles.grabber} />
            {[sheetDay - 1, sheetDay, sheetDay + 1].map((i) =>
              i < 0 || i > LAST_DAY ? null : <DayPage key={i} index={i} invested={invested} dayPos={dayPos} pitch={dayPitch} />,
            )}
          </Animated.View>
        </GestureDetector>
      )}
    </View>
  );
}

/** One month's dots, placed by how far the pager is from it. */
function MonthPage({ index, page, width, children }: { index: number; page: SharedValue<number>; width: number; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: (index - page.get()) * width }],
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: lk.page,
    overflow: 'hidden',
  },
  fill: {
    flex: 1,
  },
  screen: {
    position: 'absolute',
    left: 19,
    color: lk.ink,
    fontFamily: mono.bold,
    fontSize: 15.5,
    lineHeight: 20,
  },
  hero: {
    position: 'absolute',
    left: 19,
    right: 0,
  },
  heroText: {
    color: lk.ink,
    fontFamily: mono.bold,
    fontSize: 35,
    lineHeight: 48,
  },
  heroBlue: {
    color: lk.hero,
  },
  rule: {
    position: 'absolute',
    left: 19,
    right: 19,
    height: 1,
    backgroundColor: lk.rule,
  },
  summary: {
    position: 'absolute',
    left: 19,
    right: 90,
  },
  month: {
    color: lk.ink,
    fontFamily: mono.bold,
    fontSize: 15.5,
    lineHeight: 20,
    marginBottom: 12,
  },
  figure: {
    color: lk.text,
    fontFamily: mono.regular,
    fontSize: 15.5,
    lineHeight: 24,
  },
  red: {
    color: lk.red,
  },
  arrows: {
    position: 'absolute',
    right: 32,
    flexDirection: 'row',
    gap: 29,
    height: 28,
    alignItems: 'center',
  },
  toggle: {
    position: 'absolute',
    right: 19,
    width: 162,
    height: 43,
    borderRadius: 21.5,
    backgroundColor: lk.track,
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumb: {
    position: 'absolute',
    top: 2,
    bottom: 2,
    borderRadius: 20,
    backgroundColor: lk.thumb,
    boxShadow: '0 1 2 rgba(0,0,0,0.08)',
  },
  option: {
    width: 66,
    height: 43,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionWide: {
    width: 96,
  },
  optionText: {
    color: lk.ink,
    fontFamily: mono.medium,
    fontSize: 12,
  },
  touch: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  tabs: {
    position: 'absolute',
    alignSelf: 'center',
    width: 269,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#D6D8D5',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  tab: {
    width: 87,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabOn: {
    backgroundColor: '#C6C9C5',
  },
  tabText: {
    color: lk.ink,
    fontFamily: mono.bold,
    fontSize: 9.5,
  },
  tabTextOn: {
    color: lk.blue,
  },
  dim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000',
  },
  sheet: {
    position: 'absolute',
    bottom: SHEET_SIDE,
    borderTopLeftRadius: 38,
    borderTopRightRadius: 38,
    borderBottomLeftRadius: 46,
    borderBottomRightRadius: 46,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  sheetTint: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(224,226,224,0.8)',
  },
  grabber: {
    position: 'absolute',
    top: 6,
    alignSelf: 'center',
    width: 56,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
});
