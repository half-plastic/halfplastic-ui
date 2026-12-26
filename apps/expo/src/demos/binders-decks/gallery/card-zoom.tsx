import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolate,
  LayoutAnimationConfig,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';
import { cardFrame, CardsView } from '../cards-view';
import type { Card } from '../data';
import { CARD_ASPECT, CARD_RADIUS } from '../theme';
import { AddSheet } from './add-sheet';
import { CLOSE, OPEN, smooth } from './motion';
import type { Rect } from './thumbs';

const SHEET_SPRING = smooth(440);
/** Height of the strip the card screen shrinks into, below the status bar. */
const PANEL = 158;
/** Gap between that strip and the sheet; the grabber sits in it. */
const GAP = 18;
/** The card's top and height inside the strip. */
const PANEL_CARD = { top: 8, height: 145 };
/** Corner radius of the screen while it is still smaller than the display. */
const SCREEN_RADIUS = 46;

type Props = {
  cards: Card[];
  index: number;
  /** The grid tile it grows out of. */
  from: Rect;
  /** 0 → 1 as the screen takes over; owned above so the page behind can step back. */
  zoom: SharedValue<number>;
  /** The tile to shrink back into for whichever card is showing by then. */
  rectFor: (index: number) => Rect | null;
  /** Set to the index of the card on show, so the grid leaves that tile's place empty. */
  lifted: SharedValue<number>;
  onClosed: () => void;
};

/**
 * The card screen, opened from a tile.
 *
 * The whole screen is drawn small enough that its big card lies exactly on
 * the tile, and at that size only the card shows: flat, no shadow, the rest of
 * the screen still transparent. Then the screen grows to fill the display
 * while everything around the card fades in. Closing is the same in reverse,
 * so the card you were looking at settles back into its place in the grid.
 * "+" shrinks the screen into a strip at the top, over a sheet.
 */
export function CardZoom({ cards, index, from, zoom, rectFor, lifted, onClosed }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const frame = cardFrame(width, insets.top);
  const current = useRef(index);
  const [adding, setAdding] = useState<Card | null>(null);
  const [closing, setClosing] = useState(false);
  const [open, setOpen] = useState(false);

  // The tile this screen is anchored to. It moves when you leave on a different card.
  const fx = useSharedValue(from.x);
  const fy = useSharedValue(from.y);
  const fw = useSharedValue(from.width);
  const sheet = useSharedValue(0);
  const dragFrom = useSharedValue(0);

  const panelH = insets.top + PANEL;
  const sheetTop = panelH + GAP;
  const sheetH = height - sheetTop;

  // Stay out of sight until the big card has its art, so what appears over
  // the tile is the same picture the tile was showing.
  const started = useRef(false);
  const visible = useSharedValue(0);
  const start = () => {
    if (started.current) return;
    started.current = true;
    setOpen(true);
  };
  // The glass switching on is a React commit, and animations wait for those.
  // So that goes first, and the move starts on the frame after: the card
  // appears over the tile, the tile empties and the screen starts to grow,
  // all at once.
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => {
      visible.set(1);
      lifted.set(current.current);
      zoom.set(withSpring(1, OPEN));
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };
  useEffect(() => {
    const fallback = setTimeout(start, 320);
    const pending = timers.current;
    return () => {
      clearTimeout(fallback);
      pending.forEach(clearTimeout);
    };
  }, []);

  const close = () => {
    const to = rectFor(current.current);
    if (to) {
      fx.set(to.x);
      fy.set(to.y);
      fw.set(to.width);
    }
    setClosing(true);
    zoom.set(
      withSpring(0, CLOSE, (done) => {
        if (done) scheduleOnRN(onClosed);
      }),
    );
  };

  // The card on show can be sent off into a binder (see "✓" below).
  const vanish = useSharedValue(0);
  const fly = useSharedValue(0);
  const [flight, setFlight] = useState<{ card: Card; to: Rect } | null>(null);
  const [landed, setLanded] = useState(false);

  // --- the add sheet ------------------------------------------------------
  const openSheet = (card: Card) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAdding(card);
    sheet.set(withSpring(1, SHEET_SPRING));
  };
  const sheetGone = () => {
    setAdding(null);
    setLanded(false);
  };
  const closeSheet = () => {
    // If the card was sent to a binder, it comes back as the screen does.
    vanish.set(withDelay(140, withTiming(0, { duration: 320 })));
    sheet.set(
      withSpring(0, SHEET_SPRING, (done) => {
        if (done) scheduleOnRN(sheetGone);
      }),
    );
  };

  // --- "✓": the card leaves the strip and drops into the binder you picked --
  const stripW = PANEL_CARD.height / CARD_ASPECT;
  const strip = { x: (width - stripW) / 2, y: insets.top + PANEL_CARD.top, width: stripW, height: PANEL_CARD.height };

  const land = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLanded(true);
    // The binder has drawn the card in its pocket by the time the flying one goes.
    later(() => setFlight(null), 90);
    later(closeSheet, 720);
  };
  const confirm = (to: Rect | null) => {
    if (!adding || flight) return;
    if (!to) return closeSheet();
    setFlight({ card: adding, to });
    fly.set(0);
    // A beat for the binder to step forward, then the card goes.
    vanish.set(withDelay(90, withTiming(1, { duration: 1 })));
    fly.set(
      withDelay(
        170,
        withTiming(1, { duration: 400, easing: Easing.bezier(0.45, 0, 0.7, 0.9) }, (done) => {
          if (done) scheduleOnRN(land);
        }),
      ),
    );
  };

  const flying = useAnimatedStyle(() => {
    if (!flight) return { opacity: 0 };
    const p = fly.get();
    const to = flight.to;
    // It falls: sideways at an even pace, downwards faster and faster.
    const drop = p * p;
    return {
      opacity: 1,
      transform: [
        { translateX: interpolate(p, [0, 1], [strip.x + strip.width / 2, to.x + to.width / 2]) - strip.width / 2 },
        { translateY: interpolate(drop, [0, 1], [strip.y + strip.height / 2, to.y + to.height / 2]) - strip.height / 2 },
        { rotate: `${Math.sin(p * Math.PI) * 7}deg` },
        { scale: interpolate(p, [0, 1], [1, to.width / strip.width]) },
      ],
    };
  });

  const drag = usePanGesture({
    activeOffsetY: [-12, 12],
    failOffsetX: [-24, 24],
    onActivate: () => {
      'worklet';
      dragFrom.set(sheet.get());
    },
    onUpdate: (e) => {
      'worklet';
      const k = dragFrom.get() - e.translationY / sheetH;
      // Pulled up past the top it gives a little, then holds.
      sheet.set(k > 1 ? 1 + (k - 1) * 0.12 : Math.max(0, k));
    },
    onDeactivate: (e) => {
      'worklet';
      const away = e.velocityY > 700 || (sheet.get() < 0.7 && e.velocityY > -300);
      if (away) vanish.set(withTiming(0, { duration: 240 }));
      sheet.set(
        withSpring(away ? 0 : 1, { ...SHEET_SPRING, velocity: -e.velocityY / sheetH }, (done) => {
          if (done && away) scheduleOnRN(sheetGone);
        }),
      );
    },
  });

  // Everything but the card: in a little after the screen starts to grow, and
  // fully there before it stops.
  const presence = useDerivedValue(() => interpolate(zoom.get(), [0.06, 0.62], [0, 1], 'clamp'));

  // The window the screen shows through. Full size, until the sheet turns it into a strip.
  const clip = useAnimatedStyle(() => {
    const k = Math.min(1, sheet.get());
    return {
      opacity: visible.get(),
      height: interpolate(k, [0, 1], [height, panelH]),
      borderBottomLeftRadius: interpolate(k, [0, 1], [0, 40]),
      borderBottomRightRadius: interpolate(k, [0, 1], [0, 40]),
    };
  });
  const stripGround = useAnimatedStyle(() => ({ opacity: Math.min(1, sheet.get() * 3) }));

  const content = useAnimatedStyle(() => {
    const z = zoom.get();
    const k = sheet.get();
    // The big card's centre, in the screen's own coordinates...
    const cx = width / 2;
    const cy = frame.top + frame.height / 2;
    // ...and where it should be on the display right now.
    const tileH = fw.get() * CARD_ASPECT;
    const restY = interpolate(k, [0, 1], [cy, insets.top + PANEL_CARD.top + PANEL_CARD.height / 2]);
    const atX = interpolate(z, [0, 1], [fx.get() + fw.get() / 2, cx]);
    const atY = interpolate(z, [0, 1], [fy.get() + tileH / 2, restY]);
    const s = interpolate(z, [0, 1], [fw.get() / frame.width, 1]) * interpolate(k, [0, 1], [1, PANEL_CARD.height / frame.height]);
    return {
      // Rounded while it is smaller than the display, square once it fills it.
      borderRadius: interpolate(z, [0, 0.85, 1], [SCREEN_RADIUS, SCREEN_RADIUS, 0]) / s,
      transform: [{ translateX: atX - s * cx }, { translateY: atY - s * cy }, { scale: s }],
    };
  });

  const blackout = useAnimatedStyle(() => ({ opacity: Math.min(1, sheet.get() * 1.4) }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - sheet.get()) * (sheetH + GAP + 12) }],
  }));

  return (
    // skipExiting: once closed, this goes at once. Otherwise the screen's own
    // fade-outs keep a dark ghost of it parked over the tile.
    <LayoutAnimationConfig skipExiting>
      <View style={StyleSheet.absoluteFill} pointerEvents={closing ? 'none' : 'auto'}>
        <Animated.View pointerEvents="none" style={[styles.blackout, blackout]} />

        <Animated.View style={[styles.clip, { width }, clip]}>
          <Animated.View pointerEvents="none" style={[styles.stripGround, stripGround]} />
          {/* In the strip the screen's colour has to reach past its own (now small) edges. */}
          <Animated.View style={[styles.content, { width, height }, adding ? null : styles.contained, content]}>
            <CardsView
              cards={cards}
              startIndex={index}
              top="close"
              onTop={close}
              left="heart"
              onAdd={openSheet}
              onIndexChange={(i) => {
                current.current = i;
                lifted.set(i);
              }}
              onReady={start}
              tucked={sheet}
              presence={presence}
              glass={open && !closing}
              vanish={vanish}
            />
          </Animated.View>
          {adding ? <Pressable haptic={false} style={StyleSheet.absoluteFill} onPress={closeSheet} accessibilityLabel="Back to the card" /> : null}
        </Animated.View>

        {adding ? (
          <GestureDetector gesture={drag}>
            <Animated.View style={[styles.sheet, { top: sheetTop, height: sheetH + 40 }, sheetStyle]}>
              <View style={styles.grabber} />
              <AddSheet card={adding} onClose={closeSheet} onConfirm={confirm} landed={landed} />
            </Animated.View>
          </GestureDetector>
        ) : null}

        {flight ? (
          <Animated.View
            pointerEvents="none"
            style={[styles.flying, { width: strip.width, height: strip.height, borderRadius: strip.width * CARD_RADIUS }, flying]}>
            <Image source={flight.card.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={0} />
          </Animated.View>
        ) : null}
      </View>
    </LayoutAnimationConfig>
  );
}

const styles = StyleSheet.create({
  blackout: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000',
  },
  clip: {
    position: 'absolute',
    left: 0,
    top: 0,
    overflow: 'hidden',
    borderCurve: 'continuous',
  },
  stripGround: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#0D0C0F',
  },
  content: {
    position: 'absolute',
    left: 0,
    top: 0,
    transformOrigin: 'left top',
    borderCurve: 'continuous',
  },
  contained: {
    overflow: 'hidden',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: '#111112',
    borderTopLeftRadius: 38,
    borderTopRightRadius: 38,
    borderCurve: 'continuous',
  },
  grabber: {
    position: 'absolute',
    top: -12,
    alignSelf: 'center',
    width: 36,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(235,235,245,0.4)',
  },
  flying: {
    position: 'absolute',
    left: 0,
    top: 0,
    overflow: 'hidden',
    borderCurve: 'continuous',
    boxShadow: '0 6 14 rgba(0,0,0,0.45)',
  },
});
