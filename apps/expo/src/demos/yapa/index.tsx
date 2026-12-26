import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureStateManager, useNativeGesture, usePanGesture } from 'react-native-gesture-handler';
import Animated, { scrollTo, useAnimatedRef, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import * as Haptics from '@/utils/haptics';
import { cards, sorted, subtitle, type Sort } from './data';
import { SettledProvider } from './glass';
import { Grid, useTiles } from './grid';
import { Header } from './header';
import { Large } from './large';
import { Page, useSlot } from './page';
import { pictures, usePictures } from './pictures';
import { colors, FLIGHT, PAGE_IN, PAGE_OUT, RATIO, SWAP, WASH } from './theme';
import { useBlend } from './wash';

/** The rarest first, with the pink Jirachi V at the front: the cards one swipes to from there differ most in colour. */
const START: Sort = 'Rarity';
const FIRST = sorted(START)[0];

/** Pulled this far, or let go of at this speed, the card goes back to the grid. */
const PULL = 110;
const FLICK = 700;
/** How much smaller it has got after a whole screen's pull, and at the most. */
const DWINDLE = 0.62;
const LEAST = 0.55;
/** Let go of too soon, it goes back to its slot. */
const BACK = { duration: 420, dampingRatio: 0.86 } as const;

// Out here, not inside the gesture: the React Compiler lifts a helper that
// captures nothing out of a worklet, and it is no worklet any more.
function within(v: number) {
  'worklet';
  return Math.min(1, Math.max(0, v));
}

type Berth = { x: number; y: number; width: number; opacity: number };

/** The near end of the flight: the slot, or wherever a finger has taken the card from it. It gets smaller round the point it is held by. */
function carried(b: Berth, dx: number, dy: number, grip: { x: number; y: number }, H: number): Berth {
  'worklet';
  const width = b.width * Math.max(LEAST, 1 - Math.max(0, dy / H) * DWINDLE);
  const less = b.width - width;
  return { x: b.x + dx + less * grip.x, y: b.y + dy + less * RATIO * grip.y, width, opacity: b.opacity };
}

function thud() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/**
 * Grid, page and one card in between. The page lies over the grid and only
 * ever fades; the card you tapped flies from its tile to its slot on a spring
 * of its own, while both of its resting places stay empty. Pulling the page
 * down puts the same card in the air and in your hand, to be let go of over
 * the grid.
 */
export function YapaScreen() {
  const { height: H } = useWindowDimensions();
  const [sort, setSort] = useState<Sort>(START);
  const order = sorted(sort);
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const [large, setLarge] = useState(false);
  const picture = usePictures();
  const tiles = useTiles();
  const slot = useSlot();
  const card = cards[order[at]];

  const grid = useAnimatedRef<Animated.ScrollView>();
  const gridY = useSharedValue(0);
  const scroller = useAnimatedRef<Animated.ScrollView>();
  const pageY = useSharedValue(0);
  const pager = useAnimatedRef<Animated.ScrollView>();
  const pagerX = useSharedValue(0);

  /** 0 in the grid, 1 in the slot. */
  const flight = useSharedValue(0);
  const shown = useSharedValue(0);
  const flying = useSharedValue(-1);
  const leaving = useSharedValue(false);
  const away = useSharedValue(-1);
  /** Both ends of the flight, on the screen. */
  const tile = useSharedValue({ x: 0, y: 0, width: 100 });
  const berth = useSharedValue({ x: 0, y: 0, width: 100, opacity: 1 });
  /** How far a finger has carried it from there, and the point of the card it is held by. */
  const held = useSharedValue(false);
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const fromX = useSharedValue(0);
  const fromY = useSharedValue(0);
  const grip = useSharedValue({ x: 0.5, y: 0.5 });
  const wash = useBlend(FIRST);
  const title = useBlend(FIRST);

  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const onOpen = (place: number) => {
    const r = tiles.rect(place);
    const s = slot.at(0);
    setAt(place);
    scroller.current?.scrollTo({ y: 0, animated: false });
    pager.current?.scrollTo({ x: place * slot.pitch, animated: false });
    wash.go(order[place], null);
    title.go(order[place], null);
    cancelAnimationFrame(raf.current);
    // A moment for the page and the card in the air to become this one, then off.
    raf.current = requestAnimationFrame(() => {
      raf.current = requestAnimationFrame(() => {
        setOpen(true);
        tile.set({ x: r.x, y: r.y - gridY.get(), width: r.width });
        berth.set({ x: s.x, y: s.y, width: s.width, opacity: 1 });
        flight.set(0);
        dragX.set(0);
        dragY.set(0);
        flying.set(place);
        leaving.set(false);
        away.set(place);
        flight.set(
          withSpring(1, FLIGHT, (done) => {
            if (done) flying.set(-1);
          }),
        );
        shown.set(withTiming(1, PAGE_IN));
      });
    });
  };

  const land = (place: number, velocityX = 0, velocityY = 0) => {
    'worklet';
    const r = tiles.rect(place);
    const s = slot.at(pageY.get());
    // Caught on its way in, it turns round where it is; from the page, it starts from wherever scrolling has left it.
    if (flying.get() < 0) berth.set({ x: s.x, y: s.y, width: s.width, opacity: s.opacity });
    tile.set({ x: r.x, y: r.y - gridY.get(), width: r.width });
    flying.set(place);
    leaving.set(true);
    away.set(place);
    shown.set(withTiming(0, PAGE_OUT));
    // The finger's speed, as far as it is along the way.
    const a = tile.get();
    const b = carried(berth.get(), dragX.get(), dragY.get(), grip.get(), H);
    const wayX = b.x - a.x;
    const wayY = b.y - a.y;
    const velocity = (velocityX * wayX + velocityY * wayY) / Math.max(1, wayX * wayX + wayY * wayY);
    flight.set(
      withSpring(0, { ...FLIGHT, velocity }, (done) => {
        if (!done) return;
        flying.set(-1);
        away.set(-1);
      }),
    );
  };
  const onClose = () => {
    cancelAnimationFrame(raf.current);
    land(at);
    setOpen(false);
  };
  const letGo = () => {
    thud();
    setOpen(false);
  };

  const scroll = useNativeGesture({});
  const pull = usePanGesture({
    simultaneousWith: scroll,
    activeOffsetY: 10,
    failOffsetX: [-12, 12],
    maxPointers: 1,
    onTouchesDown: (e) => {
      'worklet';
      if (held.get()) return;
      // Only from the top of the page, with a card at rest in the slot or on its way back there from the last pull.
      const still = Math.abs(pagerX.get() - away.get() * slot.pitch) < 1;
      if (pageY.get() > 1 || !still || leaving.get() || flight.get() < 0.999) GestureStateManager.fail(e.handlerTag);
    },
    onActivate: (e) => {
      'worklet';
      const s = slot.at(0);
      if (flying.get() < 0) {
        berth.set({ x: s.x, y: s.y, width: s.width, opacity: 1 });
        grip.set({ x: within((e.absoluteX - s.x) / s.width), y: within((e.absoluteY - s.y) / s.height) });
        dragX.set(0);
        dragY.set(0);
        flying.set(away.get());
      }
      flight.set(1);
      held.set(true);
      fromX.set(dragX.get() - e.translationX);
      fromY.set(dragY.get() - e.translationY);
    },
    onUpdate: (e) => {
      'worklet';
      const y = fromY.get() + e.translationY;
      dragX.set(fromX.get() + e.translationX);
      dragY.set(y > 0 ? y : y * 0.25);
      shown.set(1 - 0.7 * Math.min(1, Math.max(0, y / (H * 0.42))));
    },
    onDeactivate: (e) => {
      'worklet';
      if ((dragY.get() > PULL && e.velocityY > -FLICK / 2) || (e.velocityY > FLICK && dragY.get() > 20)) {
        land(away.get(), e.velocityX, e.velocityY);
        scheduleOnRN(letGo);
        return;
      }
      shown.set(withTiming(1, { duration: 220 }));
      dragX.set(withSpring(0, { ...BACK, velocity: e.velocityX }));
      dragY.set(
        withSpring(0, { ...BACK, velocity: e.velocityY }, (done) => {
          // Not if it has been caught again, or sent off, on the way.
          if (done && !held.get() && !leaving.get()) flying.set(-1);
        }),
      );
    },
    onFinalize: () => {
      'worklet';
      held.set(false);
    },
  });

  const onCross = (place: number) => {
    'worklet';
    if (away.get() < 0) return;
    wash.go(order[place], WASH);
    title.go(order[place], SWAP);
    away.set(place);
    // The grid keeps up out of sight, so closing always has a tile to land on.
    const y = tiles.centred(place);
    scrollTo(grid, 0, y, false);
    gridY.set(y);
    scheduleOnRN(setAt, place);
  };

  const aloft = useAnimatedStyle(() => {
    const k = flight.get();
    const a = tile.get();
    // Read here, not in a helper: Reanimated only watches the values it can see in the style.
    const b = carried(berth.get(), dragX.get(), dragY.get(), grip.get(), H);
    const width = a.width + (b.width - a.width) * k;
    return {
      opacity: flying.get() < 0 ? 0 : 1 + (b.opacity - 1) * Math.min(1, Math.max(0, k)),
      transform: [{ translateX: a.x + (b.x - a.x) * k }, { translateY: a.y + (b.y - a.y) * k }, { scale: width / slot.width }],
    };
  });

  return (
    <SettledProvider>
      <View style={styles.root}>
        <StatusBar style="dark" />
        <Grid order={order} sort={sort} onSort={setSort} scroller={grid} scrollY={gridY} away={away} onOpen={onOpen} />
        <Page
          order={order}
          at={at}
          open={open}
          picture={picture}
          shares={wash.shares}
          shown={shown}
          scrollY={pageY}
          flying={flying}
          leaving={leaving}
          scroller={scroller}
          pager={pager}
          pagerX={pagerX}
          held={held}
          scroll={scroll}
          pull={pull}
          onCross={onCross}
          onEnlarge={() => setLarge(true)}
        />
        <Animated.View style={[styles.flyer, { width: slot.width, height: slot.height }, aloft]} pointerEvents="none">
          <Image source={pictures[card.id][1]} style={StyleSheet.absoluteFill} contentFit="fill" />
          <Image source={picture(card.id)} style={StyleSheet.absoluteFill} contentFit="fill" />
        </Animated.View>
        <Header shown={shown} shares={title.shares} open={open} card={card} onClose={onClose} onLeave={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        {large ? (
          <Large
            source={picture(card.id)}
            label={`${card.name}, ${subtitle(card)}`}
            from={slot.at(Math.max(0, pageY.get()))}
            shares={wash.shares}
            onClosed={() => setLarge(false)}
          />
        ) : null}
      </View>
    </SettledProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.page },
  flyer: { position: 'absolute', left: 0, top: 0, transformOrigin: 'top left' },
});
