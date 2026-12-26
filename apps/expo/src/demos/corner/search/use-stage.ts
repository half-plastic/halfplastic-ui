import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard } from 'react-native';
import { usePanGesture } from 'react-native-gesture-handler';
import {
  cancelAnimation,
  Easing,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { SPRING } from '../theme';
import { PLACES, search, type Place } from './data';
import { CARD, type Rests } from './layout';

/** map: nothing found yet. search: the field is open. busy: looking. found: pins, and cards in the drawer. */
export type Stage = 'map' | 'search' | 'busy' | 'found';

const SEARCHING = 1150;
/** Faster than this and a drag is a flick. */
const FLICK = 350;
/** A spring takes no more speed than this from the finger, or it flies past its stop. */
const MOST = 1500;
/** How much of the finger the drawer still follows past its ends. */
const GIVE = 0.35;

const fade = (to: number, duration: number, delay = 0) => withDelay(delay, withTiming(to, { duration, easing: Easing.inOut(Easing.quad) }));

const afterCommit = (go: () => void) => requestAnimationFrame(() => requestAnimationFrame(go));

/**
 * The screen's motion. `top` places the drawer, and the chips and the sheet
 * are fixed to it; `scroll` moves the cards inside. The map goes along at half
 * the drawer's speed, so the middle of what you can still see of it stays put.
 * Nothing here touches the map's camera, which can't be driven frame by frame.
 */
export function useStage(rests: Rests) {
  const { shut, open, search: searchTop, card } = rests;
  const page = card + CARD.gap;

  const [stage, setStage] = useState<Stage>('map');
  const [query, setQuery] = useState('');
  const [places, setPlaces] = useState<Place[]>(PLACES);
  const last = places.length - 1;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stopWaiting = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  useEffect(() => stopWaiting, [stopWaiting]);

  const top = useSharedValue(shut);
  const scroll = useSharedValue(0);
  /** How much of the drawer's way the map takes part in: none while you type. */
  const pull = useSharedValue(1);
  /** The field over the button. */
  const field = useSharedValue(0);
  const vibe = useSharedValue(0);
  /** The chips and the location button. */
  const tools = useSharedValue(1);
  const bubble = useSharedValue(0);
  const pins = useSharedValue(0);
  const names = useSharedValue(0);
  const cards = useSharedValue(0);

  const mapShift = useDerivedValue(() => ((Math.max(top.get(), open) - shut) / 2) * pull.get());

  /** The drawer is more than half open. */
  const [up, setUp] = useState(false);
  useAnimatedReaction(
    () => pull.get() > 0.5 && top.get() < (open + shut) / 2,
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setUp, now);
    },
  );

  const reveal = useCallback(
    (on: boolean) => {
      pins.set(on ? withTiming(1, { duration: 130, easing: Easing.out(Easing.quad) }) : withTiming(0, { duration: 130 }));
      names.set(on ? fade(1, 230, 70) : withTiming(0, { duration: 100 }));
      cards.set(on ? fade(1, 180, 20) : withTiming(0, { duration: 130 }));
    },
    [cards, names, pins],
  );

  /** Shows the field, or puts it away. It waits for the screen's own update to be over, or that would swallow the first frames. */
  const dress = useCallback(
    (typing: boolean) => afterCommit(() => {
      field.set(withTiming(typing ? 1 : 0, { duration: 140, easing: Easing.linear }));
      vibe.set(typing ? fade(1, 200, 65) : withTiming(0, { duration: 170, easing: Easing.linear }));
      tools.set(typing ? fade(0, 165) : withTiming(1, { duration: 110, easing: Easing.linear }));
      scheduleOnUI(() => {
        'worklet';
        // The map keeps still. Only if the drawer was up does it have a way back to go.
        if (typing) pull.set(top.get() > shut - 2 ? 0 : withSpring(0, SPRING));
        top.set(withSpring(typing ? searchTop : shut, SPRING));
      });
    }),
    [field, pull, searchTop, shut, tools, top, vibe],
  );

  const openSearch = useCallback(() => {
    stopWaiting();
    setStage('search');
    bubble.set(withTiming(0, { duration: 100 }));
    cards.set(withTiming(0, { duration: 130 }));
    dress(true);
  }, [bubble, cards, dress, stopWaiting]);

  const closeSearch = useCallback(() => {
    Keyboard.dismiss();
    // What had been found before is still there.
    setStage(query ? 'found' : 'map');
    if (query) reveal(true);
    dress(false);
  }, [dress, query, reveal]);

  const submit = useCallback(
    (words: string) => {
      const q = words.trim();
      if (!q) return closeSearch();
      Keyboard.dismiss();
      setQuery(q);
      setStage('busy');
      reveal(false);
      dress(false);
      afterCommit(() => bubble.set(withTiming(1, { duration: 110, easing: Easing.linear })));
      stopWaiting();
      timers.current = [
        // Laid out in their new order while nobody can see them.
        setTimeout(() => {
          scroll.set(0);
          setPlaces(search(q));
        }, 650),
        setTimeout(() => {
          bubble.set(withTiming(0, { duration: 130 }));
          reveal(true);
          setStage('found');
        }, SEARCHING),
      ];
    },
    [bubble, closeSearch, dress, reveal, scroll, stopWaiting],
  );

  const clear = useCallback(() => {
    stopWaiting();
    setQuery('');
    setStage('map');
    bubble.set(withTiming(0, { duration: 130 }));
    reveal(false);
    top.set(withSpring(shut, SPRING));
  }, [bubble, reveal, shut, stopWaiting, top]);

  /** Brings a place's card up. */
  const show = useCallback(
    (id: string) => {
      const i = places.findIndex((p) => p.id === id);
      if (i < 0) return;
      pull.set(withTiming(1, { duration: 150 }));
      // From the shut drawer it comes up as the right card; with cards on show they roll to it.
      scheduleOnUI((to: number) => {
        'worklet';
        if (top.get() > shut - 40) scroll.set(to);
        else scroll.set(withSpring(to, SPRING));
        top.set(withSpring(open, SPRING));
      }, i * page);
    },
    [open, page, places, pull, scroll, shut, top],
  );

  const held = useSharedValue(0);
  const byHead = useSharedValue(false);
  const from = useSharedValue(0);
  /** The touch has turned into a drag, so nothing under it was pressed. */
  const dragged = useSharedValue(false);
  const searching = stage === 'search';
  const empty = stage === 'map' || stage === 'busy';

  const settle = (v: number) => {
    'worklet';
    const speed = Math.max(-MOST, Math.min(MOST, v));
    const end = last * page;
    // The cards first, wherever the drawer is: they never rest between two.
    const at = scroll.get() / page;
    // A quick flick down can be over before the drawer has moved: on the first card, or by the handle, it still means the drawer.
    const pushed = v > FLICK && (byHead.get() || scroll.get() < 1);
    const rolling = top.get() <= open + 0.5 && !pushed;
    const want = rolling && Math.abs(v) > FLICK ? (v < 0 ? Math.floor(at) + 1 : Math.ceil(at) - 1) : Math.round(at);
    const to = Math.max(0, Math.min(end, Math.max(from.get() - 1, Math.min(from.get() + 1, want)) * page));
    if (Math.abs(to - scroll.get()) > 0.1) scroll.set(withSpring(to, { ...SPRING, velocity: rolling ? -speed : 0 }));
    const up = Math.abs(v) > FLICK ? v < 0 : top.get() < (open + shut) / 2;
    top.set(withSpring(empty || !(up || rolling) ? shut : open, { ...SPRING, velocity: rolling ? 0 : speed }));
  };

  const pan = usePanGesture({
    activeOffsetY: [-7, 7],
    failOffsetX: [-22, 22],
    onBegin: (e) => {
      'worklet';
      dragged.set(false);
      byHead.set(e.absoluteY < top.get());
    },
    onActivate: (e) => {
      'worklet';
      dragged.set(true);
      cancelAnimation(top);
      cancelAnimation(scroll);
      held.set(e.translationY);
      from.set(Math.round(scroll.get() / page));
      if (!searching) pull.set(withTiming(1, { duration: 150 }));
    },
    onUpdate: (e) => {
      'worklet';
      let step = e.translationY - held.get();
      held.set(e.translationY);
      const y = top.get();
      if (searching || empty) {
        const rest = searching ? searchTop : shut;
        top.set(y + step * (y < rest || empty ? GIVE : 1));
        return;
      }
      // One finger, two things to move. Up: the drawer until it is open, then the cards. Down: the other way round.
      const end = last * page;
      const s = scroll.get();
      if (step < 0 && y > open) {
        const part = Math.max(step, open - y);
        top.set(y + part * (y > shut ? GIVE : 1));
        step -= part;
      } else if (step > 0 && (s <= 0 || byHead.get() || y > open + 0.5)) {
        top.set(y + step * (y > shut ? GIVE : 1));
        return;
      }
      if (step === 0 || (byHead.get() && step < 0)) return;
      const next = s - step * (s > end ? GIVE : 1);
      if (next < 0) {
        scroll.set(0);
        top.set(top.get() - next);
      } else scroll.set(next);
    },
    onDeactivate: (e) => {
      'worklet';
      if (!searching) settle(e.velocityY);
      else if (top.get() > searchTop + 70 || e.velocityY > FLICK) scheduleOnRN(closeSearch);
      else top.set(withSpring(searchTop, SPRING));
    },
    onFinalize: (e) => {
      'worklet';
      // Taken away by the system: come to rest all the same.
      if (!dragged.get() || !e.canceled) return;
      if (searching) top.set(withSpring(searchTop, SPRING));
      else settle(0);
    },
  });

  return useMemo(
    () => ({ stage, up, query, places, top, scroll, mapShift, field, vibe, tools, bubble, pins, names, cards, dragged, pan, page, openSearch, closeSearch, submit, clear, show }),
    [stage, up, query, places, top, scroll, mapShift, field, vibe, tools, bubble, pins, names, cards, dragged, pan, page, openSearch, closeSearch, submit, clear, show],
  );
}
export type StageMotion = ReturnType<typeof useStage>;
export type Shared = SharedValue<number>;
