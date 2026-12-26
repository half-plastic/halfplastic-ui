import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { EASE, GlyphIcon, T, Tick } from './bits';
import { hour, spanAndLength, type Task } from './data';
import { face, type Gap, type Placed } from './layout';
import { blend, row, st } from './theme';

/** When a task is added the ones below it make room at this pace. */
const ROOM = { transitionProperty: ['top', 'height'] as ('top' | 'height')[], transitionDuration: 460, transitionTimingFunction: EASE };

/** A task's shape on the line. Under way, its colour runs out where the time is. */
export function Disc({ task, height, past, width = row.circle, icon = 27 }: { task: Task; height: number; past: number; width?: number; icon?: number }) {
  const look = face(task.color, past);
  const running = past > 0 && past < 1;
  return (
    <View style={[styles.disc, { width, height, borderRadius: width / 2, backgroundColor: running ? st.idle : look.back }]}>
      {running && (
        <LinearGradient colors={[task.color, task.color, `${task.color}00`]} locations={[0, 0.8, 1]} style={[styles.spent, { height: Math.max(past * height, 8) }]} />
      )}
      <GlyphIcon name={task.glyph} size={icon} color={running && past < 0.5 ? task.color : look.ink} weight="semibold" />
    </View>
  );
}

/** What stands beside the shape: the time, the name and the tick. Centred on `y`. */
export const Words = memo(function Words({ task, y, done, onToggle, left, right }: { task: Task; y: number; done: boolean; onToggle: (id: string) => void; left: number; right: number }) {
  return (
    <>
      <View style={[styles.words, { left, top: y - 22.4 }]}>
        <View style={styles.when}>
          <T size={13} color={st.soft} style={styles.time}>
            {spanAndLength(task.start, task.length)}
          </T>
          {task.daily && <Icon sf="arrow.triangle.2.circlepath" ion="repeat" size={13.5} color={st.soft} weight="regular" />}
        </View>
        <T size={17} weight="semibold" line={23} numberOfLines={1} style={[styles.name, done && styles.struck]}>
          {task.title}
        </T>
      </View>
      <Tick color={task.color} on={done} label={`${task.title}, done`} onPress={() => onToggle(task.id)} style={[styles.tick, { right, top: y - 11 }]} />
    </>
  );
});

type TimelineProps = {
  items: Placed[];
  gaps: Gap[];
  now: number;
  done: ReadonlySet<string>;
  onToggle: (id: string) => void;
  onAdd: (start: number) => void;
};

/** The day, written out. Everything is placed by `layoutDay`, so a new task only changes numbers. */
export const Timeline = memo(function Timeline({ items, gaps, now, done, onToggle, onAdd }: TimelineProps) {
  return (
    <>
      {gaps.map((gap) => (
        <GapView key={gap.id} gap={gap} now={now} onAdd={onAdd} />
      ))}
      {items.map(({ task, top, height, past, hide }) => (
        <Animated.View key={task.id} entering={FadeIn.duration(420)} exiting={FadeOut.duration(200)} style={[styles.item, { top, height }, ROOM]}>
          {task.length ? (
            <>
              {hide !== 'start' && <Side y={0}>{hour(task.start)}</Side>}
              {height > 60 && hide !== 'end' && <Side y={height}>{hour(task.start + task.length)}</Side>}
            </>
          ) : (
            <Side y={height / 2}>{hour(task.start)}</Side>
          )}
          <View style={styles.onLine}>
            <Disc task={task} height={height} past={past} />
          </View>
          <Words task={task} y={height / 2} done={done.has(task.id)} onToggle={onToggle} left={row.text} right={row.tick - 11} />
        </Animated.View>
      ))}
    </>
  );
});

/** A time in the left margin. */
function Side({ y, now, children }: { y: number; now?: boolean; children: string }) {
  return (
    <T size={11} weight={now ? 'semibold' : 'regular'} color={now ? st.text : st.soft} style={[styles.side, { top: y - 8 }]}>
      {children}
    </T>
  );
}

function GapView({ gap, now, onAdd }: { gap: Gap; now: number; onAdd: (start: number) => void }) {
  const { top, height, past, text, free, mark } = gap;
  const here = past > 0 && past < 1;
  return (
    <Animated.View entering={FadeIn.duration(420)} exiting={FadeOut.duration(300)} style={[styles.item, { top, height }, ROOM]}>
      <Dashes gap={gap} />
      {here && (
        <Side y={past * height} now>
          {hour(now)}
        </Side>
      )}
      {mark && <Side y={mark.y}>{hour(mark.minutes)}</Side>}
      {text && (
        <Animated.View key={text} entering={FadeIn.duration(420)} exiting={FadeOut.duration(300)} style={[styles.note, { top: free || past < 1 ? 28.8 : height / 2 - 10 }]}>
          <Icon sf={past < 1 ? 'stopwatch' : 'zzz'} ion={past < 1 ? 'stopwatch-outline' : 'moon-outline'} size={past < 1 ? 16.4 : 14} color={st.soft} />
          <T size={13} color={st.soft} style={styles.noteText}>
            {free && (
              <T size={13} weight="semibold" color={st.accent}>
                {`${free} `}
              </T>
            )}
            {text}
          </T>
        </Animated.View>
      )}
      {free && (
        <Pressable onPress={() => onAdd(gap.open)} hitSlop={6} style={({ pressed }) => [styles.add, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Add task">
          <Icon sf="plus.circle.fill" ion="add-circle" size={16} color={st.accent} />
          <T size={13} weight="semibold" color={st.accent}>
            Add Task
          </T>
        </Pressable>
      )}
    </Animated.View>
  );
}

const STUB = 12;
/** One dash and the space after it. */
const STEP = 10;

/** Solid as it leaves a task and as it reaches the next, dashed between, going from one colour to the other. */
function Dashes({ gap: { height, past, from, to } }: { gap: Gap }) {
  const parts: { top: number; height: number }[] = [];
  if (height < STUB * 2 + STEP) parts.push({ top: 0, height });
  else {
    parts.push({ top: 0, height: STUB });
    for (let y = STUB + 4; y < height - STUB - 3; y += STEP) parts.push({ top: y, height: Math.min(6, height - STUB - 1.5 - y) });
    parts.push({ top: height - STUB, height: STUB });
  }
  return parts.map((part) => {
    const a = part.top / height;
    const b = (part.top + part.height) / height;
    const ink = (t: number) => (past >= 1 || (past > 0 && t <= past) ? blend(from, to, t) : st.idle);
    return <LinearGradient key={part.top} colors={[ink(a), ink(b)]} style={[styles.dash, part]} />;
  });
}

const styles = StyleSheet.create({
  item: { position: 'absolute', left: 0, right: 0 },
  onLine: { position: 'absolute', left: row.line - row.circle / 2, top: 0 },
  disc: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderCurve: 'continuous' },
  spent: { position: 'absolute', left: 0, right: 0, top: 0 },
  side: { position: 'absolute', left: 0, width: 42.2, height: 16, lineHeight: 16, textAlign: 'right' },
  words: { position: 'absolute', right: 70 },
  when: { flexDirection: 'row', alignItems: 'center', height: 20, gap: 4.5 },
  time: { letterSpacing: 0.1 },
  name: { marginTop: 1 },
  struck: { textDecorationLine: 'line-through', color: '#8A8A8E' },
  tick: { position: 'absolute' },
  dash: { position: 'absolute', left: row.line - 1.5, width: 3 },
  note: { position: 'absolute', left: 114.5, right: 16, height: 20, flexDirection: 'row', alignItems: 'center', gap: 7.6 },
  noteText: { letterSpacing: 0.1 },
  add: {
    position: 'absolute',
    left: 114.4,
    top: 58.8,
    height: 27.6,
    borderRadius: 13.8,
    paddingLeft: 10.5,
    paddingRight: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: st.idle,
  },
  pressed: { opacity: 0.6 },
});
