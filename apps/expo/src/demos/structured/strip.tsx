import { Canvas, Circle, Group } from '@shopify/react-native-skia';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { GlyphIcon, T } from './bits';
import { dateOf, daysOf, type Task } from './data';
import type { Screen } from './week';
import { at, ramp, st } from './theme';

type StripProps = {
  week: number;
  pos: SharedValue<number>;
  pull: SharedValue<number>;
  reach: number;
  screen: Screen;
  day: number;
  tasksOf: (day: number) => Task[];
  onPick: (day: number) => void;
};

/** The week's days and dates. The same weekday is marked on every page, so the next week already has its day picked as it slides in. */
export const Strip = memo(function Strip({ week, pos, pull, reach, screen, day, tasksOf, onPick }: StripProps) {
  const { width, inset } = screen;
  const pitch = (width - at.side * 2) / 7;
  const page = useAnimatedStyle(() => ({ transform: [{ translateX: (week - pos.get()) * width }] }));
  const dots = useAnimatedStyle(() => ({ opacity: 1 - ramp(pull.get() / reach, 0, 1) }));
  const days = daysOf(week);
  return (
    <Animated.View style={[styles.page, { top: inset }, page]} pointerEvents="box-none">
      {days.map((of, i) => {
        const { weekday, date, month } = dateOf(of);
        const on = (((of - day) % 7) + 7) % 7 === 0;
        const today = of === 0;
        return (
          <Pressable
            key={of}
            onPress={() => onPick(of)}
            style={[styles.day, { left: at.side + pitch * i, width: pitch }]}
            accessibilityRole="button"
            accessibilityState={{ selected: of === day }}
            accessibilityLabel={`${weekday}, ${month} ${date}`}>
            <T size={12} color={st.label} style={styles.weekday}>
              {weekday}
            </T>
            <Animated.View
              style={[
                styles.mark,
                { left: pitch / 2 - 15, backgroundColor: today ? st.accent : '#000000', opacity: on ? 1 : 0, transform: [{ scale: on ? 1 : 0.6 }] },
                { transitionProperty: ['opacity', 'transform'], transitionDuration: on ? 200 : 90 },
              ]}
            />
            <T size={17} weight="semibold" color={on ? '#FFFFFF' : today ? st.accent : st.text} style={styles.date}>
              {date}
            </T>
          </Pressable>
        );
      })}
      <Animated.View style={[styles.dots, { width }, dots]} pointerEvents="none" collapsable={false}>
        {days.map((of, i) => (
          <Dots key={of} tasks={tasksOf(of)} x={at.side + pitch * (i + 0.5)} />
        ))}
      </Animated.View>
    </Animated.View>
  );
});

const DOT = 12.4;
const CUT = 1.2;
const ROOM = 8;

/** A day's tasks in small, each with a real gap cut round it out of the one before. */
const Dots = memo(function Dots({ tasks, x }: { tasks: Task[]; x: number }) {
  // As many as fit under the date; with more, they move closer together.
  const step = Math.min(10.2, 26 / Math.max(1, tasks.length - 1));
  const width = DOT + step * (tasks.length - 1);
  return (
    <View style={{ position: 'absolute', left: x - width / 2 - CUT, top: 0, width: width + CUT * 2, height: ROOM * 2 }} collapsable={false}>
      <Canvas style={StyleSheet.absoluteFill} colorSpace="srgb">
        <Group layer>
          {tasks.map((task, i) => (
            <Group key={task.id}>
              <Circle cx={CUT + DOT / 2 + step * i} cy={ROOM} r={DOT / 2 + (i ? CUT : 0)} color="#000000" blendMode="clear" />
              <Circle cx={CUT + DOT / 2 + step * i} cy={ROOM} r={DOT / 2} color={task.color} />
            </Group>
          ))}
        </Group>
      </Canvas>
      {step > 8 &&
        tasks.map((task, i) => (
          <View key={task.id} style={{ position: 'absolute', left: CUT + step * i + (DOT - 6.2) / 2 - (i < tasks.length - 1 ? 0.4 : 0), top: ROOM - 3.1 }}>
            <GlyphIcon name={task.glyph} size={6.2} color="#FFFFFF" weight="semibold" />
          </View>
        ))}
    </View>
  );
});

const styles = StyleSheet.create({
  page: { position: 'absolute', left: 0, right: 0, height: at.sheet },
  day: { position: 'absolute', top: at.weekdays - 12, height: at.dots - at.weekdays + 24, alignItems: 'center' },
  weekday: { position: 'absolute', top: 4, lineHeight: 16 },
  mark: { position: 'absolute', top: at.numbers - at.weekdays - 3, width: 30, height: 30, borderRadius: 15 },
  date: { position: 'absolute', top: at.numbers - at.weekdays, lineHeight: 24 },
  dots: { position: 'absolute', left: 0, top: at.dots - ROOM, height: ROOM * 2 },
});
