import { LinearGradient } from 'expo-linear-gradient';
import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withDecay, withSpring, type SharedValue } from 'react-native-reanimated';

import { GlyphIcon, T } from './bits';
import { daysOf, type Task } from './data';
import { DISC, face, fitWeek, hourY, layoutColumn, nextUp, spent } from './layout';
import type { Planner } from './use-planner';
import { at, blend, clamp, rubber, SETTLE, st } from './theme';

/** Room left under the last circle: when scrolled to the end, and when a circle down there is the one picked. */
const FOOT = 46;
const CLEAR = 23.4;
const HOURS = Array.from({ length: 20 }, (_, i) => i + 4);

export type Screen = { width: number; height: number; inset: number };

type WeekProps = {
  week: number;
  /** The week in the middle of the screen, in weeks from today's; pages slide past it. */
  pos: SharedValue<number>;
  screen: Screen;
  now: number;
  done: ReadonlySet<string>;
  tasksOf: Planner['tasksOf'];
  /** The picked day, if it is in this week. */
  picked: number | null;
  /** The week is what is on screen, not hidden behind the day. */
  shown: boolean;
};

/** Seven days as seven lines, on one scale of hours. */
export const Week = memo(function Week({ week, pos, screen, now, done, tasksOf, picked, shown }: WeekProps) {
  const { width, height, inset } = screen;
  const days = daysOf(week);
  const card = height - at.cardBottom - at.cardHeight;
  const plans = days.map((day) => ({ day, tasks: tasksOf(day) }));
  const scale = fitWeek(plans, now, card - CLEAR - inset - at.week);
  const columns = plans.map(({ day, tasks }) => {
    return { day, discs: layoutColumn(day, tasks, now, scale), up: nextUp(day, tasks, now, done) };
  });
  const early = Math.min(0, ...columns.map((c) => c.discs[0].top));
  const start = inset + at.week - early;
  const last = Math.max(...columns.map((c) => c.discs[c.discs.length - 1]).map((d) => d.top + d.height));
  const max = Math.max(0, start + last + FOOT - card);

  // It scrolls by itself so that the picked day's next task is in sight.
  const chosen = columns.find((c) => c.day === picked);
  const mark = chosen?.discs.find((d) => d.task.id === chosen.up.id);
  const goal = mark ? clamp(start + mark.top + mark.height + CLEAR - card, 0, max) : 0;
  const scroll = useSharedValue(goal);
  useEffect(() => {
    scroll.set(shown ? withSpring(goal, SETTLE) : goal);
    // Only when something else is picked: coming back to the week leaves it as it was.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal, picked]);

  const from = useSharedValue(0);
  const pan = usePanGesture({
    enabled: shown,
    activeOffsetY: [-9, 9],
    failOffsetX: [-10, 10],
    onActivate: () => {
      'worklet';
      from.set(scroll.get());
    },
    onUpdate: (e) => {
      'worklet';
      const y = from.get() - e.translationY;
      const end = clamp(y, 0, max);
      scroll.set(end + (y === end ? 0 : rubber(y - end, height)));
    },
    onDeactivate: (e) => {
      'worklet';
      const y = scroll.get();
      const end = clamp(y, 0, max);
      scroll.set(y === end ? withDecay({ velocity: -e.velocityY, clamp: [0, max], rubberBandEffect: true }) : withSpring(end, { ...SETTLE, velocity: -e.velocityY }));
    },
  });

  const page = useAnimatedStyle(() => ({ transform: [{ translateX: (week - pos.get()) * width }] }));
  const body = useAnimatedStyle(() => ({ transform: [{ translateY: -scroll.get() }] }));
  const pitch = (width - at.side * 2) / 7;

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[StyleSheet.absoluteFill, page]} collapsable={false}>
        <Animated.View style={[StyleSheet.absoluteFill, body]}>
          {HOURS.map((h) => (
            <View key={h} style={[styles.hour, { top: start + (h === 4 ? 4.8 : hourY(h * 60, scale)) - 6 }]}>
              <T size={8.2} weight="semibold" color={st.label} style={styles.figure}>
                {h % 12 || 12}
              </T>
              <T size={5.6} weight="semibold" color={st.label} style={styles.half}>
                {h < 12 ? 'AM' : 'PM'}
              </T>
            </View>
          ))}
          {columns.map(({ day, discs, up }, i) => (
            <Column key={day} day={day} discs={discs} now={now} x={at.side + pitch * (i + 0.5)} top={start} ringed={day === picked && shown ? up.id : null} />
          ))}
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
});

type ColumnProps = { day: number; discs: ReturnType<typeof layoutColumn>; now: number; x: number; top: number; ringed: string | null };

function Column({ day, discs, now, x, top, ringed }: ColumnProps) {
  return (
    <View style={[styles.column, { left: x - DISC / 2, top }]}>
      {discs.slice(1).map((disc, i) => {
        const before = discs[i];
        const y = before.top + before.height;
        return <Line key={disc.task.id} from={before.task} to={disc.task} y={y - 1} height={disc.top - y + 2} past={spent(day, now, before.task.start + before.task.length, disc.task.start)} />;
      })}
      {discs.map(({ task, top: y, height, past }) => {
        const look = face(task.color, past);
        return (
          <View key={task.id} style={[styles.spot, { top: y, height }]}>
            <Animated.View style={[styles.ring, { opacity: ringed === task.id ? 1 : 0, transitionProperty: 'opacity', transitionDuration: 260 }]} />
            <View style={[styles.disc, { height, backgroundColor: past > 0 && past < 1 ? st.idle : look.back }]}>
              {past > 0 && past < 1 && <LinearGradient colors={[task.color, task.color, `${task.color}00`]} locations={[0, 0.8, 1]} style={[styles.spent, { height: past * height }]} />}
              <GlyphIcon name={task.glyph} size={23.6} color={past > 0 && past < 0.5 ? task.color : look.ink} weight="semibold" />
            </View>
          </View>
        );
      })}
    </View>
  );
}

/** From one task's colour to the next one's, grey from where the time hasn't got to. */
function Line({ from, to, y, height, past }: { from: Task; to: Task; y: number; height: number; past: number }) {
  if (height <= 2) return null;
  const run = past * height;
  return (
    <View style={[styles.line, { top: y, height, backgroundColor: past < 1 ? st.idle : undefined }]}>
      {past > 0 && (
        <LinearGradient
          colors={past < 1 ? [from.color, blend(from.color, to.color, past), st.idle] : [from.color, to.color]}
          locations={past < 1 ? [0, Math.max(0, 1 - 9 / run), 1] : [0, 1]}
          style={{ height: past < 1 ? run + 3 : height }}
        />
      )}
    </View>
  );
}

const RING = 45.6;

const styles = StyleSheet.create({
  hour: { position: 'absolute', left: 0, width: 21.8, height: 12, flexDirection: 'row', justifyContent: 'flex-end' },
  figure: { lineHeight: 12 },
  half: { lineHeight: 9.6, letterSpacing: 0.2 },
  column: { position: 'absolute', width: DISC },
  line: { position: 'absolute', left: DISC / 2 - 1.5, width: 3 },
  spot: { position: 'absolute', left: 0, width: DISC },
  disc: { width: DISC, borderRadius: DISC / 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  spent: { position: 'absolute', left: 0, right: 0, top: 0 },
  ring: {
    position: 'absolute',
    left: (DISC - RING) / 2,
    right: (DISC - RING) / 2,
    top: (DISC - RING) / 2,
    bottom: (DISC - RING) / 2,
    borderRadius: RING / 2,
    backgroundColor: '#FFFFFF',
    boxShadow: '0 1px 7px rgba(0,0,0,0.2)',
  },
});
