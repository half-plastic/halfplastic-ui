import { StatusBar } from 'expo-status-bar';
import { useDeferredValue, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, useCompetingGestures, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withDecay, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { selectionAsync } from '@/utils/haptics';
import { dateOf, weekOf } from './data';
import { DaySheet } from './day-sheet';
import { HeaderFrost } from './header-frost';
import { layoutDay } from './layout';
import { NewTask, type NewTaskRequest } from './new-task';
import { Strip } from './strip';
import { TabBar } from './tab-bar';
import { at, clamp, PAGE, rubber, SETTLE, st } from './theme';
import { Avatar, Title } from './title';
import { AVATAR, AVATAR_ROOM, TITLE_HEIGHT } from './title.types';
import { useDays } from './use-days';
import { usePlanner } from './use-planner';
import { Week } from './week';

/** How far down the sheet is when the title turns, on the way to the week and on the way back. */
const TURN = 0.25;
const RETURN = 0.08;

/** Weeks kept ready either side of the one on screen. */
const NEAR = [-2, -1, 0, 1, 2];

/**
 * A day and its week. One value, `pull`, is how far the day's sheet has been
 * dragged down: it lays out the sheet, fades the week in behind it and picks
 * what is written where, so it can be stopped or turned round anywhere. Below
 * zero the same value is how far the day itself is scrolled.
 */
export function StructuredScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const inset = Math.max(insets.top, 24);
  const screen = { width, height, inset };
  const planner = usePlanner();
  const { day, setDay, now, done, tasksOf, toggle } = planner;

  const reach = height - at.cardBottom - at.cardHeight - inset - at.sheet;
  const pull = useSharedValue(0);
  const [week, setWeek] = useState(false);
  /** The + on its way to being the new-task sheet. */
  const swell = useSharedValue(0);
  const [request, setRequest] = useState<NewTaskRequest | null>(null);

  useAnimatedReaction(
    () => pull.get() / reach,
    (p, before) => {
      if (before === null) return;
      if (before <= TURN && p > TURN) scheduleOnRN(setWeek, true);
      else if (before >= RETURN && p < RETURN) scheduleOnRN(setWeek, false);
    },
  );

  /* The sheets: the picked day's, and the days either side of it. */
  /** The week a swipe just left, which keeps the day it had marked while it slides away. */
  const [left, setLeft] = useState<{ week: number; day: number } | null>(null);
  const onSwiped = (next: number, before: number) => {
    if (weekOf(next) === weekOf(before)) return;
    setLeft({ week: weekOf(before), day: before });
    roll(weekOf(next));
  };
  // Taken apart here: a worklet that used the whole of it would freeze the ref in it.
  const { cards, turn, track, scrolls, last, pick, swipe, settle } = useDays({ width, pull, setDay, onSwiped, onRest: () => setLeft(null) });

  /* Weeks. */
  const shown = weekOf(day);
  // The title and the card turn at once; the week that is now two away is built a moment later.
  const middle = useDeferredValue(shown);
  const pos = useSharedValue(0);
  const fromPos = useSharedValue(0);
  /** The week it is on or on its way to, so that quick swipes add up. */
  const target = useSharedValue(0);
  /** The weeks are following the day, so passing one doesn't pick anything. */
  const led = useRef(false);
  const roll = (to: number) => {
    led.current = true;
    target.set(to);
    pos.set(withSpring(to, PAGE));
  };
  const land = (to: number) => {
    if (!led.current) pick(last.current.day + (to - weekOf(last.current.day)) * 7);
  };
  const grabbed = () => {
    led.current = false;
  };
  // The day follows as a week crosses the middle, not once it has come to rest.
  useAnimatedReaction(
    () => Math.round(pos.get()),
    (to, before) => {
      if (before !== null && to !== before) scheduleOnRN(land, to);
    },
  );
  const toToday = () => {
    const away = weekOf(last.current.day);
    pick(0);
    if (away === 0) return;
    // From however far off, it is one page.
    led.current = true;
    target.set(0);
    pos.set(Math.sign(away));
    pos.set(withSpring(0, PAGE));
  };
  const weeks = {
    grab: () => {
      'worklet';
      fromPos.set(pos.get());
      scheduleOnRN(grabbed);
    },
    move: (x: number) => {
      'worklet';
      pos.set(fromPos.get() - x / width);
    },
    drop: (velocity: number) => {
      'worklet';
      const home = target.get();
      const to = clamp(Math.round(pos.get() - (velocity * 0.22) / width), home - 1, home + 1);
      target.set(to);
      pos.set(
        withSpring(to, { ...PAGE, velocity: -velocity / width }, (done) => {
          if (done) scheduleOnRN(land, to);
        }),
      );
    },
  };

  /** The touch in progress turned into a drag, so what it began on wasn't tapped. */
  const dragged = useSharedValue(false);
  const go = (to: 'day' | 'week') => pull.set(withSpring(to === 'week' ? reach : 0, SETTLE));
  const onPick = (next: number) => {
    if (dragged.get()) return;
    pick(next);
    if (weekOf(next) !== target.get()) roll(weekOf(next));
  };
  const onToggle = (id: string) => {
    if (!dragged.get()) toggle(id);
  };
  const onAdd = (on: number, start: number) => {
    if (!dragged.get()) setRequest({ day: on, start });
  };
  const turnOver = () => {
    if (!dragged.get()) go(week ? 'day' : 'week');
  };
  const sideways = usePanGesture({
    activeOffsetX: [-10, 10],
    failOffsetY: [-12, 12],
    onBegin: () => {
      'worklet';
      dragged.set(false);
    },
    onActivate: () => {
      'worklet';
      dragged.set(true);
      weeks.grab();
    },
    onUpdate: (e) => {
      'worklet';
      weeks.move(e.translationX);
    },
    onDeactivate: (e) => {
      'worklet';
      weeks.drop(e.velocityX);
    },
  });

  /* The sheet. */
  const tasks = tasksOf(day);
  const long = Math.max(0, layoutDay(day, tasks, now).height + at.cardBottom + 24 - (height - inset - at.sheet));
  const from = useSharedValue(0);
  // A tick where letting go starts to mean the other view.
  const half = useDerivedValue(() => pull.get() > reach / 2);
  const held = useSharedValue(false);
  useAnimatedReaction(
    () => half.get(),
    (low, before) => {
      if (before !== null && low !== before && held.get()) scheduleOnRN(selectionAsync);
    },
  );
  const drag = usePanGesture({
    activeOffsetY: [-8, 8],
    failOffsetX: [-16, 16],
    onBegin: () => {
      'worklet';
      dragged.set(false);
    },
    onActivate: () => {
      'worklet';
      dragged.set(true);
      settle();
      from.set(pull.get());
      held.set(true);
    },
    onUpdate: (e) => {
      'worklet';
      const y = from.get() + e.translationY;
      const end = clamp(y, -long, reach);
      pull.set(end + (y === end ? 0 : rubber(y - end, height)));
    },
    onDeactivate: (e) => {
      'worklet';
      held.set(false);
      const y = pull.get();
      const v = e.velocityY;
      if (y > 0) {
        pull.set(withSpring(y + v * 0.18 > reach / 2 ? reach : 0, { ...SETTLE, velocity: v }));
      } else if (y > -long && long > 0) {
        pull.set(withDecay({ velocity: v, clamp: [-long, 0], rubberBandEffect: true }));
      } else {
        pull.set(withSpring(-long, { ...SETTLE, velocity: v }));
      }
    },
  });

  /** On the sheet a swipe goes to the next day; on the card it has become, to the next week. */
  const byWeek = useSharedValue(false);
  const across = usePanGesture({
    activeOffsetX: [-10, 10],
    failOffsetY: [-12, 12],
    onBegin: () => {
      'worklet';
      dragged.set(false);
    },
    onActivate: () => {
      'worklet';
      dragged.set(true);
      byWeek.set(half.get());
      if (byWeek.get()) weeks.grab();
      else swipe.grab();
    },
    onUpdate: (e) => {
      'worklet';
      if (byWeek.get()) weeks.move(e.translationX);
      else swipe.move(e.translationX);
    },
    onDeactivate: (e) => {
      'worklet';
      if (byWeek.get()) weeks.drop(e.velocityX);
      else swipe.drop(e.velocityX);
    },
  });
  const onSheet = useCompetingGestures(drag, across);

  const behind = useAnimatedStyle(() => ({ opacity: clamp(pull.get() / reach, 0, 1) }));
  const date = dateOf(day);
  const text = week ? date.month : `${date.short} ${date.date},`;

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <GestureDetector gesture={sideways}>
        <View style={StyleSheet.absoluteFill} collapsable={false}>
          <Animated.View style={[StyleSheet.absoluteFill, behind]} pointerEvents={week ? 'auto' : 'none'} accessibilityElementsHidden={!week}>
            {NEAR.map((n) => (
              <Week
                key={middle + n}
                week={middle + n}
                pos={pos}
                screen={screen}
                now={now}
                done={done}
                tasksOf={tasksOf}
                picked={middle + n === shown ? day : null}
                shown={week}
              />
            ))}
          </Animated.View>
          <HeaderFrost height={inset + at.edge} />
          {NEAR.map((n) => (
            <Strip key={middle + n} week={middle + n} pos={pos} pull={pull} reach={reach} screen={screen} day={left?.week === middle + n ? left.day : day} tasksOf={tasksOf} onPick={onPick} />
          ))}
          <View style={[styles.title, { top: inset + at.title - TITLE_HEIGHT / 2 }]}>
            <Title text={text} year={date.year} width={width - 90} />
            <Pressable
              onPress={turnOver}
              style={[StyleSheet.absoluteFill, { right: width * 0.3 }]}
              accessibilityRole="button"
              accessibilityLabel={`${text} ${date.year}. Show the ${week ? 'day' : 'week'}`}
            />
          </View>
          <View style={[styles.avatar, { top: inset + at.title - AVATAR / 2 - AVATAR_ROOM }]} pointerEvents={week ? 'none' : 'auto'}>
            <Avatar hidden={week} />
            <Pressable style={styles.avatarButton} accessible={!week} accessibilityRole="button" accessibilityLabel="People on this day" />
          </View>
        </View>
      </GestureDetector>

      <GestureDetector gesture={onSheet}>
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none" collapsable={false}>
          {cards.map((c) => (
            <DaySheet
              key={`${c.turn}:${c.day}`}
              day={c.day}
              turn={c.turn}
              track={track}
              pull={pull}
              scrolls={scrolls}
              reach={reach}
              screen={screen}
              current={c.turn === turn}
              week={week}
              tasksOf={tasksOf}
              now={now}
              done={done}
              onToggle={onToggle}
              onAdd={onAdd}
              onOpen={turnOver}
            />
          ))}
        </View>
      </GestureDetector>

      <TabBar
        week={week}
        swell={swell}
        onTimeline={() => {
          toToday();
          go('day');
        }}
        onNew={() => setRequest({ day })}
      />
      <NewTask request={request} screen={screen} bottom={insets.bottom} planner={planner} open={swell} onDone={() => setRequest(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: st.page, overflow: 'hidden' },
  title: { position: 'absolute', left: 26.4 },
  avatar: { position: 'absolute', right: 15.8 - AVATAR_ROOM },
  avatarButton: { position: 'absolute', left: AVATAR_ROOM, top: AVATAR_ROOM, width: AVATAR, height: AVATAR },
});
