import { useFonts } from 'expo-font';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture, useSimultaneousGestures, useTapGesture } from 'react-native-gesture-handler';
import { useAnimatedReaction, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { Hint } from '@/components/hint';
import { tapHaptic } from '@/utils/haptics';
import { fontSources } from '../theme';
import { BoardCanvas, eveningAt } from './board-canvas';
import { cellNear, cellUnder, collectionAt, findCollection, type Cell } from './board-map';
import { BottomBar, TopBar, Veils } from './chrome';
import { COLLECTIONS, FOR_ME, SURPRISES } from './data';
import { Products } from './products';
import { Spoken } from './spoken';
import { su } from './theme';
import { FREE, HELD, useBoard } from './use-board';
import { useKit } from './use-kit';

/** Where the board stands when it opens: column and row of the card nearest the middle. */
const START: Cell = { c: 1, r: 0 };

/**
 * Shop's gift finder: an endless board of collections that "Surprise me"
 * rolls up into a snow globe, shakes, and opens again somewhere else.
 *
 * The board, the globe and the snow are one Skia picture drawn from a dozen
 * shared values (`use-board.ts`); the products inside a collection are views.
 */
function Surprise() {
  const { width: W, height: H } = useWindowDimensions();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const kit = useKit(START, W, H);

  /** The collection whose products are there, open or waiting to be. */
  const [inside, setInside] = useState(START);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [night, setNight] = useState(false);
  const [saved, setSaved] = useState<ReadonlySet<string>>(new Set());
  const turn = useRef(0);
  const [surprised, setSurprised] = useState(false);
  const [moving, setMoving] = useState(false);

  const prepare = (cell: Cell) => {
    setInside(cell);
    setMounted(true);
  };
  const board = useBoard(START, { onLand: prepare, onClosed: () => setMounted(false) });
  const { zoom, focusX, focusY, mode, press, pressed, dive } = board;

  const title = useSharedValue(0);
  useEffect(() => {
    title.set(withTiming(open ? 1 : 0, { duration: open ? 200 : 180 }));
  }, [open, title]);

  useAnimatedReaction(
    () => eveningAt(zoom.get()) > 0.6,
    (now, before) => {
      if (now !== before) scheduleOnRN(setNight, now);
    },
  );

  const enter = (cell: Cell) => {
    prepare(cell);
    setOpen(true);
  };
  const leave = () => {
    setOpen(false);
    scheduleOnUI(board.close);
  };

  const fromX = useSharedValue(0);
  const fromY = useSharedValue(0);
  const pan = usePanGesture({
    minDistance: 5,
    onActivate: () => {
      'worklet';
      board.hold();
      scheduleOnRN(setMoving, true);
      fromX.set(focusX.get());
      fromY.set(focusY.get());
    },
    onUpdate: (e) => {
      'worklet';
      // At the size it is now, so the card stays under the finger while the board is still zooming.
      const s = Math.exp(zoom.get());
      focusX.set(focusX.get() - e.changeX / s);
      focusY.set(focusY.get() - e.changeY / s);
    },
    onDeactivate: (e) => {
      'worklet';
      if (mode.get() === HELD) board.settle(e.velocityX, e.velocityY);
      else board.fling(e.velocityX, e.velocityY);
    },
    onFinalize: () => {
      'worklet';
      scheduleOnRN(setMoving, false);
    },
  });

  const tap = useTapGesture({
    maxDistance: 8,
    onBegin: (e) => {
      'worklet';
      if (mode.get() !== FREE || zoom.get() < -0.02) return;
      // A touch stops a board that is still rolling.
      focusX.set(focusX.get());
      focusY.set(focusY.get());
      const cell = cellUnder(focusX.get() + e.x - W / 2, focusY.get() + e.y - H / 2);
      if (!cell) return;
      pressed.set(cell);
      press.set(withTiming(1, { duration: 110 }));
    },
    onActivate: (e) => {
      'worklet';
      if (mode.get() !== FREE) {
        board.settle(0, 0);
        scheduleOnRN(tapHaptic);
        return;
      }
      if (zoom.get() < -0.02) return;
      const cell = cellUnder(focusX.get() + e.x - W / 2, focusY.get() + e.y - H / 2);
      if (!cell) return;
      board.open(cell);
      scheduleOnRN(tapHaptic);
      scheduleOnRN(enter, cell);
    },
    onFinalize: () => {
      'worklet';
      press.set(withTiming(0, { duration: 180 }));
    },
  });
  const gesture = useSimultaneousGestures(pan, tap);

  const here = (): Cell => cellNear(focusX.get(), focusY.get());
  const surprise = () => {
    setSurprised(true);
    const to = findCollection(SURPRISES[turn.current % SURPRISES.length], here());
    turn.current += 1;
    scheduleOnUI(board.surprise, to);
  };
  const forMe = () => {
    const to = findCollection(FOR_ME[turn.current % FOR_ME.length], here());
    turn.current += 1;
    scheduleOnUI(board.glideTo, to);
  };

  const index = collectionAt(inside.c, inside.r);
  const collection = COLLECTIONS[index];

  return (
    <View style={styles.root}>
      <StatusBar style={night ? 'light' : 'dark'} animated />
      <GestureDetector gesture={gesture}>
        <View style={StyleSheet.absoluteFill} collapsable={false}>
          {kit && <BoardCanvas board={board} kit={kit} />}
        </View>
      </GestureDetector>
      <Spoken board={board} open={open} onOpen={enter} />
      {mounted && (
        <Products
          key={`${inside.c}:${inside.r}`}
          collection={index}
          dive={dive}
          live={open}
          saved={saved}
          onSave={(id) =>
            setSaved((s) => {
              const next = new Set(s);
              if (!next.delete(id)) next.add(id);
              return next;
            })
          }
        />
      )}
      <Veils zoom={zoom} title={title} />
      <TopBar title={title} open={open} collection={collection} onLeave={() => (router.canGoBack() ? router.back() : router.replace('/'))} onBack={leave} />
      <BottomBar zoom={zoom} dive={dive} open={open} onSurprise={surprise} onForMe={forMe} />
      <Hint show={!surprised && !open && !moving} at={{ x: 74, y: H - insets.bottom - 122 }} words={{ x: 46, y: -46 }} bend={0.24} text="tap here" />
    </View>
  );
}

export function ShopSurpriseScreen() {
  const [loaded] = useFonts(fontSources);
  if (!loaded) return <View style={styles.root} />;
  return <Surprise />;
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: su.page, overflow: 'hidden' } });
