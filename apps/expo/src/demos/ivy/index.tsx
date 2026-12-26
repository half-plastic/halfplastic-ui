import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { RecapBody } from './recap';
import { Sparkles } from './sparkles';
import { DAYS, ivy, RECAP, REVEAL_MS, START, STEPS, type Day } from './theme';

const N = DAYS.length;
const PAGE = { duration: 520, dampingRatio: 0.9 } as const;
const SHEET = { duration: 520, dampingRatio: 0.86 } as const;
/** Space between day names: tight when they head a list, wide over a recap. */
const GAP_LIST = 21;
const GAP_RECAP = 53;
/** How much of the day's sheet stays on screen while you are in Review. */
const DOCK = 141;

function tick() {
  Haptics.selectionAsync();
}
function thud() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}
function tada() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

type Strip = { listLeft: number[]; recapLeft: number[]; recapMid: number[] };

/** One day's name in the strip along the top. */
function DayName({ index, title, strip, page, recap, W, T, onLayout, onPress }: {
  index: number;
  title: string;
  strip: Strip;
  page: SharedValue<number>;
  recap: SharedValue<number>;
  W: number;
  T: number;
  onLayout: (w: number) => void;
  onPress: () => void;
}) {
  const style = useAnimatedStyle(() => {
    const p = page.get();
    const k = recap.get();
    // Heading a list: the current day sits at the left edge, the rest queue after it.
    const xList = strip.listLeft[index] - interpolate(p, STEPS, strip.listLeft) + 16;
    // Over a recap: the current day is centred, its neighbours half off either side.
    const xRecap = strip.recapLeft[index] + W / 2 - interpolate(p, STEPS, strip.recapMid);
    return {
      transform: [
        { translateX: xList + (xRecap - xList) * k },
        { translateY: T + 109 + 265.5 * k },
      ],
    };
  });
  const text = useAnimatedStyle(() => ({
    color: interpolateColor(Math.min(1, Math.abs(index - page.get())), [0, 1], [ivy.text, '#B4ABA6']),
  }));
  return (
    <Animated.View style={[styles.dayName, style]} onLayout={(e) => onLayout(e.nativeEvent.layout.width)}>
      <Pressable onPress={onPress} hitSlop={6} accessibilityRole="button" accessibilityLabel={title}>
        <Animated.Text style={[styles.dayText, text]}>{title}</Animated.Text>
      </Pressable>
    </Animated.View>
  );
}

function Todo({ title, done, onPress }: { title: string; done: boolean; onPress: () => void }) {
  return (
    <Pressable style={styles.todo} onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: done }}>
      <View style={[styles.check, done && styles.checkDone]}>
        {done ? (
          <Icon sf="checkmark" ion="checkmark" size={14} color="#FFFFFF" weight="bold" />
        ) : (
          <View style={styles.checkGlyph} />
        )}
      </View>
      <Text style={[styles.todoText, done && styles.todoDone]} numberOfLines={1}>
        {title}
      </Text>
    </Pressable>
  );
}

type PageProps = {
  day: Day;
  index: number;
  page: SharedValue<number>;
  reveal: SharedValue<number>;
  recap: SharedValue<number>;
  W: number;
  H: number;
  T: number;
  done: ReadonlySet<string>;
  onToggle: (title: string) => void;
  onToday: () => void;
};

/** A day's content. Recaps and lists share the pager; only what is in them differs. */
function DayPage({ day, index, page, reveal, recap, W, H, T, done, onToggle, onToday }: PageProps) {
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: (index - page.get()) * W }],
  }));
  const allDone = useAnimatedStyle(() => ({ opacity: 1 - recap.get() }));
  const today = DAYS[2];
  const left = today.kind === 'list' ? today.todos.filter((t) => !done.has(t)).length : 0;

  if (day.kind === 'recap') {
    return (
      <Animated.View style={[StyleSheet.absoluteFill, slide]} pointerEvents="box-none">
        <View style={{ position: 'absolute', left: 0, right: 0, top: T + 236 }} pointerEvents="none">
          <Sparkles reveal={reveal} />
        </View>
        <RecapBody day={day} reveal={reveal} top={T + 428} />
        <Animated.Text style={[styles.allDone, { top: H * 0.56 }, allDone]}>All Done</Animated.Text>
        <Pressable style={[styles.footer, { top: H - 69 - 14 }]} onPress={onToday} hitSlop={14} accessibilityRole="button">
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{left}</Text>
          </View>
          <Text style={styles.footerText}>Today</Text>
          <Icon sf="arrow.right" ion="arrow-forward" size={15} color={ivy.orange} weight="medium" />
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[StyleSheet.absoluteFill, slide]} pointerEvents="box-none">
      <LinearGradient colors={['rgba(230,188,168,0)', '#E6BCA8']} style={styles.dusk} pointerEvents="none" />
      <View style={[styles.todos, { top: T + 161 }]}>
        {day.todos.map((t) => (
          <Todo key={t} title={t} done={done.has(t)} onPress={() => onToggle(t)} />
        ))}
      </View>
      <Pressable style={[styles.add, { top: H - 157 }]} accessibilityRole="button" accessibilityLabel="Add Action">
        <Icon sf="plus" ion="add" size={19} color="#8E8E93" />
        <Text style={styles.addText}>Add Action</Text>
      </Pressable>
      <Pressable style={[styles.footer, { top: H - 69 - 14 }]} onPress={tada} hitSlop={14} accessibilityRole="button">
        <Icon sf="lock.open.fill" ion="lock-open" size={17} color={ivy.orange} />
        <Text style={[styles.footerText, styles.commit]}>Commit</Text>
      </Pressable>
    </Animated.View>
  );
}

/**
 * Ivy's day view. Past days are recaps that build themselves when you land
 * on them: a burst of light, stars spinning up out of it, then the numbers
 * and the list. Pull a day down to find Review waiting behind it.
 */
export function IvyScreen() {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  /** The reference has a 59pt status bar; everything hangs off that. */
  const T = insets.top - 59;
  const dockY = H - DOCK;

  const [index, setIndex] = useState(START);
  const [widths, setWidths] = useState<number[]>(() => DAYS.map(() => 0));
  const [done, setDone] = useState<ReadonlySet<string>>(new Set());
  const [docked, setDocked] = useState(false);

  const page = useSharedValue(START);
  /**
   * 0 = the day is headed like a list, 1 = laid out as a recap. A past day
   * arrives as a list that says "All Done", then turns into its recap.
   */
  const recap = useSharedValue(0);
  const sheetY = useSharedValue(0);
  const r0 = useSharedValue(0);
  const r1 = useSharedValue(0);
  const r2 = useSharedValue(0);
  const r3 = useSharedValue(0);
  const r4 = useSharedValue(0);
  const reveals = [r0, r1, r2, r3, r4];

  const startPage = useSharedValue(START);
  const startY = useSharedValue(0);
  /** 0 undecided, 1 sideways, 2 up and down. */
  const dir = useSharedValue(0);

  // Where each name sits in the two layouts, given how wide the names are.
  const strip: Strip = { listLeft: [], recapLeft: [], recapMid: [] };
  let a = 0;
  let b = 0;
  widths.forEach((w) => {
    strip.listLeft.push(a);
    strip.recapLeft.push(b);
    strip.recapMid.push(b + w / 2);
    a += w + GAP_LIST;
    b += w + GAP_RECAP;
  });

  /** Plays a recap's build, or winds it back once it is out of sight. */
  const cue = (target: number) => {
    'worklet';
    reveals.forEach((r, i) => {
      if (!RECAP[i]) return;
      if (i === target) {
        if (r.get() < 1) r.set(withDelay(recap.get() > 0.5 ? 170 : 470, withTiming(1, { duration: REVEAL_MS, easing: Easing.linear })));
      } else {
        r.set(withDelay(420, withTiming(0, { duration: 0 })));
      }
    });
  };
  const goTo = (target: number) => {
    'worklet';
    page.set(withSpring(target, PAGE));
    recap.set(RECAP[target] ? withDelay(recap.get() > 0.5 ? 0 : 300, withSpring(1, PAGE)) : withSpring(0, PAGE));
    cue(target);
    scheduleOnRN(setIndex, target);
  };

  useEffect(() => {
    recap.set(withDelay(250, withSpring(1, PAGE)));
    r1.set(withDelay(420, withTiming(1, { duration: REVEAL_MS, easing: Easing.linear })));
  }, [r1, recap]);

  const dock = () => {
    setDocked(true);
    sheetY.set(withSpring(dockY, SHEET));
    thud();
  };
  const undock = () => {
    setDocked(false);
    sheetY.set(withSpring(0, SHEET));
  };

  const pan = usePanGesture({
    maxPointers: 1,
    minDistance: 8,
    onBegin: () => {
      'worklet';
      dir.set(0);
      startPage.set(page.get());
      startY.set(sheetY.get());
    },
    onUpdate: (e) => {
      'worklet';
      if (dir.get() === 0) {
        const sideways = Math.abs(e.translationX) > Math.abs(e.translationY);
        // Docked under Review, the sheet only moves up and down.
        dir.set(sideways && startY.get() < 1 ? 1 : 2);
      }
      if (dir.get() === 1) {
        let p = startPage.get() - e.translationX / W;
        if (p < 0) p *= 0.3;
        else if (p > N - 1) p = N - 1 + (p - (N - 1)) * 0.3;
        page.set(p);
      } else {
        let y = startY.get() + e.translationY;
        if (y < 0) y *= 0.2;
        else if (y > dockY) y = dockY + (y - dockY) * 0.2;
        sheetY.set(y);
      }
    },
    onDeactivate: (e) => {
      'worklet';
      if (dir.get() === 1) {
        const from = Math.round(startPage.get());
        const flicked = Math.round(page.get() - (e.velocityX * 0.18) / W);
        const target = Math.min(N - 1, Math.max(0, Math.min(from + 1, Math.max(from - 1, flicked))));
        if (target !== from) scheduleOnRN(tick);
        goTo(target);
        return;
      }
      const wasDocked = startY.get() > 1;
      const moved = sheetY.get() - startY.get();
      const down = wasDocked ? !(moved < -50 || e.velocityY < -500) : moved > dockY * 0.22 || e.velocityY > 700;
      sheetY.set(withSpring(down ? dockY : 0, { ...SHEET, velocity: e.velocityY }));
      if (down !== wasDocked) scheduleOnRN(down ? dock : undock);
    },
  });

  const toggle = (title: string) => {
    tick();
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  };

  const sheet = useAnimatedStyle(() => {
    const y = sheetY.get();
    const round = interpolate(y, [0, 36], [0, 38], 'clamp');
    return { transform: [{ translateY: y }], borderTopLeftRadius: round, borderTopRightRadius: round };
  });
  const sky = useAnimatedStyle(() => ({ opacity: recap.get() }));
  const listOnly = useAnimatedStyle(() => ({ opacity: 1 - recap.get() }));
  const content = useAnimatedStyle(() => ({
    opacity: interpolate(sheetY.get(), [dockY * 0.45, dockY * 0.9], [1, 0], 'clamp'),
  }));
  const label = useAnimatedStyle(() => ({
    opacity: interpolate(sheetY.get(), [dockY * 0.7, dockY], [0, 1], 'clamp'),
  }));
  const grabber = useAnimatedStyle(() => ({
    opacity: Math.max(recap.get(), interpolate(sheetY.get(), [0, 40], [0, 1], 'clamp')),
    transform: [{ translateY: interpolate(sheetY.get(), [0, dockY], [T + 70, 11], 'clamp') }],
  }));
  const review = useAnimatedStyle(() => ({
    opacity: interpolate(sheetY.get(), [0, dockY * 0.6], [0.3, 1], 'clamp'),
  }));

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />

      {/* Review, waiting behind the day. */}
      <Animated.View style={[StyleSheet.absoluteFill, review]} pointerEvents={docked ? 'auto' : 'none'}>
        <Pressable style={[styles.done, { top: T + 68 }]} onPress={undock} hitSlop={12} accessibilityRole="button">
          <Text style={styles.doneText}>Done</Text>
        </Pressable>
        <Text style={[styles.reviewTitle, { top: T + 105 }]}>Review</Text>
        <Text style={[styles.empty, { top: H * 0.43 }]}>No unfinished actions{'\n'}for selected day.</Text>
        <Pressable
          style={[styles.showing, { top: H - 200 }]}
          accessibilityRole="button"
          accessibilityLabel="Showing unfinished for selected day">
          <Text style={styles.showingText}>Showing unfinished for selected day</Text>
        </Pressable>
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.sheet, sheet]}>
          <Animated.View style={[StyleSheet.absoluteFill, content]}>
            <Animated.View style={[StyleSheet.absoluteFill, sky]} pointerEvents="none">
              <LinearGradient colors={[ivy.peach, ivy.peach, ivy.page]} locations={[0, 0.58, 0.7]} style={StyleSheet.absoluteFill} />
            </Animated.View>
            {DAYS.map((day, i) => (
              <DayPage
                key={day.title}
                day={day}
                index={i}
                page={page}
                reveal={reveals[i]}
                recap={recap}
                W={W}
                H={H}
                T={T}
                done={done}
                onToggle={toggle}
                onToday={() => goTo(2)}
              />
            ))}

            {DAYS.map((day, i) => (
              <DayName
                key={day.title}
                index={i}
                title={day.title}
                strip={strip}
                page={page}
                recap={recap}
                W={W}
                T={T}
                onLayout={(w) => setWidths((prev) => (prev[i] === w ? prev : prev.map((v, j) => (j === i ? w : v))))}
                onPress={() => {
                  if (i !== index) tick();
                  goTo(i);
                }}
              />
            ))}

            {/* Faded out over a recap and while docked, so it mustn't catch touches there. */}
            <Animated.View style={[styles.chip, { top: T + 69.5 }, listOnly]} pointerEvents={RECAP[index] || docked ? 'none' : 'auto'}>
              <Pressable hitSlop={{ top: 10, bottom: 10, left: 12, right: 12 }} accessibilityRole="button" accessibilityLabel="3 in Review">
                <Text style={styles.chipText}>3 in Review</Text>
              </Pressable>
            </Animated.View>
            <Pressable style={[styles.more, { top: T + 67.5 }]} onPress={tick} hitSlop={10} accessibilityRole="button" accessibilityLabel="More">
              <Icon sf="ellipsis" ion="ellipsis-horizontal" size={15} color={ivy.orange} weight="bold" />
            </Pressable>
          </Animated.View>

          <Animated.View style={[styles.grabber, grabber]} pointerEvents="none" />

          {/* Docked under Review, the sheet shrinks to the day's name. Tap to bring it back. */}
          <Animated.View style={[styles.label, label]} pointerEvents={docked ? 'auto' : 'none'}>
            <Pressable style={styles.labelRow} onPress={undock} hitSlop={20} accessibilityRole="button">
              <Icon sf="chevron.left" ion="chevron-back" size={12} color="#B1ADB0" weight="semibold" />
              <Text style={styles.labelText}>{DAYS[index].title}</Text>
              <Icon sf="chevron.right" ion="chevron-forward" size={12} color="#B1ADB0" weight="semibold" />
            </Pressable>
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: ivy.review,
  },
  sheet: {
    ...StyleSheet.absoluteFill,
    backgroundColor: ivy.page,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  dusk: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 170,
  },
  allDone: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#C9C6C4',
    fontSize: 24,
  },
  dayName: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  dayText: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  chip: {
    position: 'absolute',
    alignSelf: 'center',
    height: 27,
    paddingHorizontal: 12,
    borderRadius: 13.5,
    justifyContent: 'center',
    backgroundColor: 'rgba(229,83,26,0.1)',
  },
  chipText: {
    color: ivy.orange,
    fontSize: 13,
    fontWeight: '500',
  },
  more: {
    position: 'absolute',
    right: 16,
    width: 27,
    height: 27,
    borderRadius: 13.5,
    backgroundColor: 'rgba(120,90,70,0.09)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grabber: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    width: 32,
    height: 4.5,
    borderRadius: 2.25,
    backgroundColor: 'rgba(90,70,60,0.2)',
  },
  footer: {
    position: 'absolute',
    alignSelf: 'center',
    height: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  footerText: {
    color: ivy.orange,
    fontSize: 17,
    fontWeight: '500',
  },
  commit: {
    fontWeight: '600',
    marginLeft: -3,
  },
  badge: {
    width: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: ivy.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '700',
  },
  todos: {
    position: 'absolute',
    left: 15.5,
    right: 16,
  },
  todo: {
    height: 49,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13.5,
  },
  check: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#D4D4D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: {
    backgroundColor: ivy.orange,
  },
  checkGlyph: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.55)',
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  todoText: {
    flex: 1,
    color: ivy.body,
    fontSize: 17,
  },
  todoDone: {
    color: ivy.faint,
    textDecorationLine: 'line-through',
  },
  add: {
    position: 'absolute',
    left: 7.5,
    right: 7.5,
    height: 48,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: '#E7E7E7',
    borderWidth: 1.5,
    borderColor: '#EDAE95',
    boxShadow: '0 0 9 rgba(235,150,115,0.45)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
  },
  addText: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#B6B6BA',
    fontSize: 17,
  },
  done: {
    position: 'absolute',
    right: 16,
  },
  doneText: {
    color: ivy.orange,
    fontSize: 17,
    fontWeight: '600',
  },
  reviewTitle: {
    position: 'absolute',
    left: 15.5,
    color: ivy.text,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  empty: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#C6C3C8',
    fontSize: 26,
    lineHeight: 38,
  },
  showing: {
    position: 'absolute',
    left: 7.5,
    right: 7.5,
    height: 48,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: '#E1E0E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  showingText: {
    color: '#8E8E93',
    fontSize: 16,
  },
  label: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 53,
    alignItems: 'center',
  },
  labelRow: {
    height: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  labelText: {
    color: ivy.orange,
    fontSize: 17,
    fontWeight: '500',
  },
});
