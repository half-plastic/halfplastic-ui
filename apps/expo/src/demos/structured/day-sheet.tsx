import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { LayoutAnimationConfig, useAnimatedStyle, useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { DISPLAY_CORNER_RADIUS } from '@/utils/display-corner-radius';
import type { Task } from './data';
import { AnimatedGlass, HAS_GLASS } from './glass';
import { layoutDay, nextUp, spent } from './layout';
import { at, blend, mix, ramp, row, st } from './theme';
import { Disc, Timeline, Words } from './timeline';
import { GAP } from './use-days';
import type { Planner } from './use-planner';

const CARD_RADIUS = 38;
/** This far along the row a sheet is off the screen, and has nothing to do. */
const AWAY = 0.97;

type Props = {
  day: number;
  /** Its turn in the row of cards; the one in the middle is where `track` is. */
  turn: number;
  track: SharedValue<number>;
  /** How far the sheet is pulled down; below 0, how far its content is scrolled up. */
  pull: SharedValue<number>;
  /** What sheets on the move are scrolled by. */
  scrolls: SharedValue<Record<number, number>>;
  /** The pull that makes a week of the day. */
  reach: number;
  screen: { width: number; height: number; inset: number };
  current: boolean;
  week: boolean;
  tasksOf: Planner['tasksOf'];
  now: number;
  done: ReadonlySet<string>;
  onToggle: (id: string) => void;
  onAdd: (day: number, start: number) => void;
  onOpen: () => void;
};

/**
 * One day: a white sheet over the whole width, or a small glass card. Every
 * measure of it runs straight from one to the other with the finger. What is
 * written on the sheet stays where it is on the screen and is only cut off by
 * the sheet's edges; near the end it gives way to the one task the card shows.
 */
export const DaySheet = memo(function DaySheet({ day, turn, track, pull, scrolls, reach, screen, current, week, tasksOf, now, done, onToggle, onAdd, onOpen }: Props) {
  const { width, height, inset } = screen;
  const top = inset + at.sheet;
  const tasks = tasksOf(day);
  const up = nextUp(day, tasks, now, done);
  const { items, gaps, height: length } = layoutDay(day, tasks, now);

  const s = useDerivedValue(() => (Math.abs(turn - track.get()) > AWAY ? 0 : Math.max(0, pull.get())));
  /** From sheet to card, 0 to 1. */
  const small = useDerivedValue(() => Math.min(1, s.get() / reach));

  const frame = useAnimatedStyle(() => {
    const p = s.get() / reach;
    const side = mix(small.get(), 0, at.cardInset);
    const y = top + s.get();
    // Pulled past the end, the card moves; it doesn't get smaller.
    const bottom = p > 1 ? y + at.cardHeight : mix(p, height, height - at.cardBottom);
    return {
      width: width - side * 2,
      height: bottom - y,
      borderRadius: mix(small.get(), DISPLAY_CORNER_RADIUS, CARD_RADIUS),
      transform: [{ translateX: side + (turn - track.get()) * (width + GAP) }, { translateY: y }],
    };
  });
  const corners = useAnimatedStyle(() => ({ borderRadius: mix(small.get(), DISPLAY_CORNER_RADIUS, CARD_RADIUS) }));
  const white = useAnimatedStyle(() => ({ opacity: mix(small.get(), 1, HAS_GLASS ? 0.08 : 0.9) }));
  const sheet = useAnimatedStyle(() => {
    const p = small.get();
    // At rest the scroll is in `pull`; while the row moves, each sheet keeps its own.
    const scrolled = (scrolls.get()[turn] ?? 0) + (Math.abs(turn - track.get()) < 0.5 ? Math.min(0, pull.get()) : 0);
    return { opacity: 1 - ramp(p, 0.72, 0.95), transform: [{ translateX: -at.cardInset * p }, { translateY: scrolled }] };
  });
  const card = useAnimatedStyle(() => {
    const p = small.get();
    return { opacity: ramp(p, 0.72, 0.92), transform: [{ translateY: -130 * (1 - p) }] };
  });

  const grabber = useAnimatedStyle(() => ({ opacity: mix(small.get(), 0.18, 0.27) }));

  const face = (
    <>
      <Animated.View style={[StyleSheet.absoluteFill, styles.white, white]} />
      <Animated.View style={[styles.content, { width, height: length }, sheet]} pointerEvents={week ? 'none' : 'box-none'} accessibilityElementsHidden={week || !current}>
        {/* A sheet comes in with everything on it; only what is added later fades in. */}
        <LayoutAnimationConfig skipEntering>
          <Timeline items={items} gaps={gaps} now={now} done={done} onToggle={onToggle} onAdd={(start) => onAdd(day, start)} />
        </LayoutAnimationConfig>
      </Animated.View>
      <Animated.View style={[styles.card, { width: width - at.cardInset * 2 }, card]} pointerEvents={week ? 'auto' : 'none'} accessibilityElementsHidden={!week || !current}>
        <Pressable onPress={onOpen} style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={`Open the day, ${up.title}`} />
        <Next day={day} tasks={tasks} up={up} now={now} done={done} onToggle={onToggle} />
      </Animated.View>
      <Animated.View style={[styles.grabber, grabber]} />
    </>
  );

  return (
    <Animated.View style={[styles.frame, frame]} pointerEvents={current ? 'auto' : 'none'}>
      {HAS_GLASS ? (
        <AnimatedGlass glassEffectStyle="regular" colorScheme="light" style={[styles.glass, corners]} />
      ) : null}
      <Animated.View style={[styles.clip, corners]}>{face}</Animated.View>
    </Animated.View>
  );
});

const MIDDLE = 61.7;

/** The task the card is about, with the line that led to it and the line that goes on. */
function Next({ day, tasks, up, now, done, onToggle }: { day: number; tasks: Task[]; up: Task; now: number; done: ReadonlySet<string>; onToggle: (id: string) => void }) {
  const i = tasks.indexOf(up);
  const before = tasks[i - 1];
  const after = tasks[i + 1];
  const past = spent(day, now, up.start, up.start + up.length);
  const height = up.length ? 72 : row.circle;
  const above = before ? spent(day, now, before.start + before.length, up.start) : 0;
  const below = after ? spent(day, now, up.start + up.length, after.start) : 0;
  return (
    <>
      {before && (
        <LinearGradient
          colors={above >= 1 ? [blend(before.color, up.color, 0.3), up.color] : above > 0 ? [before.color, blend(before.color, up.color, above), st.idle, st.idle] : [st.idle, st.idle]}
          locations={above > 0 && above < 1 ? [0, 0.34, 0.52, 1] : [0, 1]}
          style={[styles.line, { top: 0, height: MIDDLE - height / 2 }]}
        />
      )}
      {after && (
        <LinearGradient
          colors={below >= 1 ? [up.color, after.color] : below > 0 ? [up.color, blend(up.color, after.color, below), st.idle] : [st.idle, st.idle]}
          style={[styles.line, { top: MIDDLE + height / 2, bottom: 0 }]}
        />
      )}
      <View style={[styles.disc, { top: MIDDLE - height / 2 }]}>
        <Disc task={up} height={height} past={past} />
      </View>
      <Words task={up} y={MIDDLE} done={done.has(up.id)} onToggle={onToggle} left={88.5} right={28.4} />
    </>
  );
}

const styles = StyleSheet.create({
  frame: { position: 'absolute', left: 0, top: 0, borderCurve: 'continuous', boxShadow: '0 2px 24px rgba(40,40,60,0.08)' },
  glass: { ...StyleSheet.absoluteFill, borderCurve: 'continuous' },
  clip: { ...StyleSheet.absoluteFill, borderCurve: 'continuous', overflow: 'hidden' },
  white: { backgroundColor: st.sheet },
  content: { position: 'absolute', left: 0, top: 0 },
  card: { position: 'absolute', left: 0, top: 0, height: at.cardHeight },
  grabber: { position: 'absolute', top: 6.4, alignSelf: 'center', width: 50, height: 5, borderRadius: 2.5, backgroundColor: '#3C3C43' },
  line: { position: 'absolute', left: 46.4, width: 3 },
  disc: { position: 'absolute', left: 48 - row.circle / 2 },
});
