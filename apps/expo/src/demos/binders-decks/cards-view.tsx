import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import type { Card } from './data';
import { Details } from './details';
import { FoilCard } from './foil-card';
import { GlassButton } from './glass';
import { MaskedView } from './masked';
import { PREVIEW_SCALE, PreviewCard } from './preview';
import { clamp, LENS_H, type ScrubState } from './scrub';
import { HOLD_SPRING, holdScrubber, letGoScrubber, Scrubber, SNAP_SPRING } from './scrubber';
import { bd, CARD_ASPECT } from './theme';

/** The card's share of the screen width, and where its top edge sits. */
const CARD_WIDTH = 0.66;
const CARD_TOP = 84;
const CARD_TO_TEXT = 55;
/** Gap between the preview card and the lens it came out of. */
const PREVIEW_LIFT = 14;

/**
 * The card does not follow the finger; it leans towards it and gives a
 * little, like something held by a spring. These are the furthest it gives,
 * sideways and up or down, however far the finger goes.
 */
const GIVE_X = 58;
const GIVE_Y = 26;
/**
 * Whether a push turns the card is decided by where the finger was heading
 * when it let go: how far it had gone, plus this many seconds more at the
 * speed it was moving. Past this share of the card's width, it turns. So a
 * short quick flick counts, a longer lazy one counts, and a slow lean that
 * stops short does not.
 */
const SWIPE_CARRY = 0.18;
const SWIPE_REACH = 0.3;
const SWIPE_SPRING = { duration: 520, dampingRatio: 0.9 } as const;
/** Let go without meaning it and the card settles back, with just a trace of overshoot. */
const BACK_SPRING = { duration: 520, dampingRatio: 0.74 } as const;
const TILT_BACK = { duration: 700, dampingRatio: 0.68 } as const;

// Pinch to zoom, as on a photo in a feed: the card comes up over everything
// else, follows the fingers, and goes back when they lift.
const ZOOM_MIN = 0.86;
const ZOOM_MAX = 3.4;
const ZOOM_BACK = { duration: 380, dampingRatio: 0.86 } as const;

/** Resistance: follows the finger at first, then levels off at `limit`. */
function give(x: number, limit: number) {
  'worklet';
  return Math.sign(x) * limit * (1 - Math.exp(-Math.abs(x) / (limit * 1.6)));
}

// What the hand feels: a soft press when the scrubber is picked up, a click
// per card going past, a knock at either end, a thud when a card lands.
function grab() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
}
function tick() {
  Haptics.selectionAsync();
}
function knock() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
}
function thud() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

type SlotProps = {
  index: number;
  /** Which card is centred, as a fractional index. */
  slide: SharedValue<number>;
  pitch: number;
  left: number;
  tucked?: SharedValue<number>;
  /** 0 → 1 as the screen arrives; the neighbours come in with it. */
  presence?: SharedValue<number>;
  /** 0 → 1 takes the centred card away (it has been sent somewhere). */
  vanish?: SharedValue<number>;
  /** How far the centred card has been pushed up or down, in points. */
  nudge: SharedValue<number>;
  /** Where a pinch has carried the centred card. */
  zoomX: SharedValue<number>;
  zoomY: SharedValue<number>;
  children: ReactNode;
};

/**
 * One place in the row of big cards. Its position comes from the card's own
 * index, not from "previous / current / next", so when the centred card
 * changes nothing has to be swapped: the same views just keep sliding.
 */
function Slot({ index, slide, pitch, left, tucked, presence, vanish, nudge, zoomX, zoomY, children }: SlotProps) {
  const style = useAnimatedStyle(() => {
    const d = index - slide.get();
    const off = Math.min(1, Math.abs(d));
    let opacity = 1;
    if (off > 0.5) {
      // When the screen shrinks into the add sheet's strip, only the centred card shows.
      if (tucked) opacity *= 1 - Math.min(1, tucked.get() * 4);
      if (presence) opacity *= presence.get();
    } else if (vanish) {
      opacity *= 1 - vanish.get();
    }
    return {
      opacity,
      // Moved, never scaled. The card inside is tilted with perspective, and
      // iOS redraws a 3D view at 1x (visibly blurred) whenever something
      // above it is scaled.
      transform: [
        { translateX: d * pitch + zoomX.get() * (1 - off) },
        { translateY: (nudge.get() + zoomY.get()) * (1 - off) },
      ],
    };
  });
  return <Animated.View style={[styles.slot, { left }, style]}>{children}</Animated.View>;
}

/** The card's own colours, blurred out behind everything. */
function Backdrop({ card }: { card: Card }) {
  return (
    <Animated.View
      key={card.id}
      entering={FadeIn.duration(520)}
      exiting={FadeOut.duration(520)}
      style={styles.backdrop}
      pointerEvents="none">
      <Image source={card.thumb} style={styles.backdropArt} contentFit="cover" blurRadius={70} transition={0} />
      <LinearGradient
        colors={['rgba(13,12,15,0.9)', 'rgba(13,12,15,0.72)', 'rgba(13,12,15,0.5)']}
        locations={[0, 0.5, 1]}
        style={styles.backdropShade}
      />
    </Animated.View>
  );
}

type Props = {
  cards: Card[];
  startIndex: number;
  /** Top-left button: a back chevron when the screen was pushed, a cross when it was presented. */
  top: 'back' | 'close';
  onTop: () => void;
  /** The button left of the scrubber: the way to the gallery, or a favourite. */
  left: 'menu' | 'heart';
  onLeft?: () => void;
  /** "+" pressed. Without it the button just ticks the card. */
  onAdd?: (card: Card) => void;
  onIndexChange?: (index: number) => void;
  /** The big card's art is on screen (again, each time the card changes). */
  onReady?: () => void;
  /** 0 → 1 tucks the top button away (the add sheet is coming up). */
  tucked?: SharedValue<number>;
  /**
   * 0 → 1 brings the screen in around the card. At 0 only the big card
   * shows, lying flat with no shadow, so it can pass for the tile it grew
   * out of. Leave it out for a screen that is simply there.
   */
  presence?: SharedValue<number>;
  /** With `presence`: whether the glass is in. It materialises and dissolves on its own. */
  glass?: boolean;
  /** 0 → 1 takes the big card away, for when it has been sent somewhere else. */
  vanish?: SharedValue<number>;
};

/** Where the big card sits, so a screen zooming into this one can aim at it. */
export function cardFrame(width: number, insetTop: number) {
  const w = Math.round(Math.min(width * CARD_WIDTH, 320));
  return { width: w, height: w * CARD_ASPECT, top: insetTop + CARD_TOP, left: (width - w) / 2 };
}

/**
 * One card, big, with its rules underneath, and a scrubber to move through
 * the binder without leaving the screen.
 */
export function CardsView({
  cards,
  startIndex,
  top,
  onTop,
  left,
  onLeft,
  onAdd,
  onIndexChange,
  onReady,
  tucked,
  presence,
  glass,
  vanish,
}: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(startIndex);
  const [added, setAdded] = useState<ReadonlySet<string>>(new Set());
  const [loved, setLoved] = useState<ReadonlySet<string>>(new Set());
  // The neighbours and the foil wait until the screen has landed: each foil is
  // a canvas, and standing three of them up mid-transition costs frames.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSettled(true), 650);
    return () => clearTimeout(t);
  }, []);
  const card = cards[index];

  const cardW = Math.round(Math.min(width * CARD_WIDTH, 320));
  const cardH = cardW * CARD_ASPECT;
  const cardTop = insets.top + CARD_TOP;
  // Clear of the home indicator, so scrubbing never turns into going home.
  const barBottom = insets.bottom > 0 ? insets.bottom + 8 : 18;
  /** Centre-to-centre distance of the big cards: the next one waits just off screen. */
  const pitch = width / 2 + cardW / 2 + 28;
  const last = cards.length - 1;
  const restY = height - barBottom - LENS_H - PREVIEW_LIFT - (cardH * PREVIEW_SCALE) / 2;

  const pos = useSharedValue(startIndex);
  const active = useSharedValue(0);
  const shown = useSharedValue(0);
  const fly = useSharedValue(0);
  const vel = useSharedValue(0);
  const current = useSharedValue(startIndex);
  const state: ScrubState = { pos, active, shown, fly, vel, current };

  // The big cards sit in a row; `slide` says which one is centred.
  const slide = useSharedValue(startIndex);
  const slideFrom = useSharedValue(startIndex);
  const swiping = useSharedValue(false);
  const nudge = useSharedValue(0);
  const zoom = useSharedValue(1);
  const zoomX = useSharedValue(0);
  const zoomY = useSharedValue(0);
  const pinching = useSharedValue(false);
  /** 1 from the moment a pinch starts until the card is back at life size. */
  const lifted = useSharedValue(0);
  /** 0 → 1 clears the text away under a zoomed card. */
  const hush = useSharedValue(0);
  // Fingers down on the card, one for a push and two for a pinch. While either
  // is, the page under it must not scroll.
  const pushing = useSharedValue(false);
  const squeezing = useSharedValue(false);
  /** Where the fingers first met, measured from the card's centre. */
  const grabX = useSharedValue(0);
  const grabY = useSharedValue(0);
  /** Dragged far enough that letting go turns the card: -1 or 1 for which way, else 0. */
  const armed = useSharedValue(0);

  const busy = useSharedValue(false);
  const details = useSharedValue(1);
  const scrollY = useSharedValue(0);
  const scroll = useAnimatedRef<Animated.ScrollView>();

  // --- tilt: a slow idle drift, plus whatever the finger adds -------------
  const clock = useSharedValue(0);
  const lastPos = useSharedValue(startIndex);
  const dragRX = useSharedValue(0);
  const dragRY = useSharedValue(0);

  useFrameCallback((frame) => {
    const dt = Math.min(0.05, (frame.timeSincePreviousFrame ?? 16) / 1000);
    clock.set(clock.get() + dt);
    // Scrub speed, low-passed so the preview swings instead of twitching.
    const p = pos.get();
    const raw = (p - lastPos.get()) / dt;
    lastPos.set(p);
    vel.set(vel.get() + (raw - vel.get()) * (1 - Math.exp(-dt / 0.085)));
  });

  // The idle drift comes in with the screen, so a card growing out of a tile
  // starts off flat, and it lies flat again in the add sheet's strip. Flat
  // matters: those are the moments the whole screen is drawn scaled down,
  // and a tilted card would go soft (see Slot).
  // Zoomed in, it lies flat too: you are reading the card, not admiring it.
  const drift = useDerivedValue(
    () =>
      (presence ? presence.get() : 1) *
      (tucked ? 1 - clamp(tucked.get() * 2.5, 0, 1) : 1) *
      (1 - clamp((zoom.get() - 1) * 5, 0, 1)),
  );
  const rx = useDerivedValue(() => (2.2 * Math.sin(clock.get() * 0.83 + 1.1) + dragRX.get()) * drift.get());
  const ry = useDerivedValue(() => (4 * Math.sin(clock.get() * 0.57) + dragRY.get()) * drift.get());
  const homeY = useDerivedValue(() => cardTop + cardH / 2 - scrollY.get());

  /** A swipe went through: the neighbour is on its way in, the rest of the screen follows. */
  const turnTo = (target: number) => {
    setIndex(target);
    onIndexChange?.(target);
    thud();
  };

  // The card is something you handle, not a page you drag. Push it any way
  // and it leans in 3D and gives a little; it only turns to the next card
  // when you mean it: a quick flick sideways, or a long pull. Because the
  // card takes touches in every direction, the page only scrolls from below it.
  const swipe = usePanGesture({
    maxPointers: 1,
    minDistance: 3,
    onBegin: () => {
      'worklet';
      pushing.set(true);
    },
    onActivate: () => {
      'worklet';
      // Not while the scrubber is in charge of which card is showing.
      const ok = !busy.get() && active.get() < 0.01 && !pinching.get();
      swiping.set(ok);
      armed.set(0);
      if (ok) slideFrom.set(slide.get());
    },
    onUpdate: (e) => {
      'worklet';
      // A second finger makes it a pinch; the card stops answering this one.
      if (pinching.get()) return;
      dragRY.set(clamp((e.translationX / cardW) * 42, -22, 22));
      dragRX.set(clamp((-e.translationY / cardH) * 40, -19, 19));
      nudge.set(give(e.translationY, GIVE_Y));
      if (!swiping.get()) return;
      const at = current.get();
      // There is no card past either end, so there it barely gives at all.
      const out = (at === 0 && e.translationX > 0) || (at === last && e.translationX < 0);
      const p = slideFrom.get() - give(e.translationX, out ? GIVE_X * 0.4 : GIVE_X) / pitch;
      slide.set(p);
      pos.set(p);
      // Past the point of no return, the hand is told.
      const sideways = Math.abs(e.translationX) > Math.abs(e.translationY) * 1.2;
      const far = !out && sideways && Math.abs(e.translationX) > cardW * SWIPE_REACH ? -Math.sign(e.translationX) : 0;
      if (far !== armed.get()) {
        armed.set(far);
        if (far !== 0) scheduleOnRN(tick);
      }
    },
    onDeactivate: (e) => {
      'worklet';
      dragRX.set(withSpring(0, TILT_BACK));
      dragRY.set(withSpring(0, TILT_BACK));
      nudge.set(withSpring(0, BACK_SPRING));
      if (!swiping.get()) return;
      swiping.set(false);
      const at = current.get();
      const pull = armed.get();
      armed.set(0);
      const reachX = e.translationX + e.velocityX * SWIPE_CARRY;
      const reachY = e.translationY + e.velocityY * SWIPE_CARRY;
      // Armed and let go at rest, or simply heading far enough sideways.
      // Flinging it back the other way at the last moment calls it off.
      let turn = 0;
      if (Math.abs(reachX) > Math.abs(reachY) * 1.1 && Math.abs(reachX) > cardW * SWIPE_REACH) turn = -Math.sign(reachX);
      else if (pull !== 0 && e.velocityX * pull < 200) turn = pull;
      const target = clamp(at + turn, 0, last);
      const velocity = -e.velocityX / pitch;
      if (target === at) {
        slide.set(withSpring(at, { ...BACK_SPRING, velocity: velocity * 0.3 }));
        pos.set(withSpring(at, SNAP_SPRING));
        return;
      }
      slide.set(withSpring(target, { ...SWIPE_SPRING, velocity }));
      pos.set(withSpring(target, SNAP_SPRING));
      current.set(target);
      scheduleOnRN(turnTo, target);
    },
    onFinalize: () => {
      'worklet';
      pushing.set(false);
      // Covers a touch that ended without ever becoming a drag.
      if (dragRX.get() !== 0) dragRX.set(withSpring(0, TILT_BACK));
      if (dragRY.get() !== 0) dragRY.set(withSpring(0, TILT_BACK));
      if (nudge.get() !== 0) nudge.set(withSpring(0, BACK_SPRING));
    },
  });

  // Two fingers: the point of the card between them stays between them, so
  // you zoom into what you are pointing at and can carry it around.
  const pinch = usePinchGesture({
    onBegin: () => {
      'worklet';
      squeezing.set(true);
    },
    onActivate: (e) => {
      'worklet';
      pinching.set(true);
      lifted.set(1);
      hush.set(withTiming(1, { duration: 90 }));
      grabX.set(e.focalX - width / 2);
      grabY.set(e.focalY - cardH / 2);
    },
    onUpdate: (e) => {
      'worklet';
      // Past either limit it still moves, only less and less.
      let z = e.scale;
      if (z < 1) z = 1 - (1 - ZOOM_MIN) * (1 - Math.exp(-(1 - z) / (1 - ZOOM_MIN)));
      else if (z > ZOOM_MAX) z = ZOOM_MAX + 0.6 * (1 - Math.exp(-(z - ZOOM_MAX) / 0.6));
      zoom.set(z);
      if (e.numberOfPointers < 2) return;
      zoomX.set(e.focalX - width / 2 - z * grabX.get());
      zoomY.set(e.focalY - cardH / 2 - z * grabY.get());
    },
    onFinalize: () => {
      'worklet';
      squeezing.set(false);
      if (!pinching.get()) return;
      pinching.set(false);
      zoom.set(
        withSpring(1, ZOOM_BACK, (done) => {
          // Only once it is back in its place does the page drop back under
          // the bar, and only then does the text return (under the bar's blur).
          if (!done) return;
          lifted.set(0);
          hush.set(withTiming(0, { duration: 220 }));
        }),
      );
      zoomX.set(withSpring(0, ZOOM_BACK));
      zoomY.set(withSpring(0, ZOOM_BACK));
    },
  });
  const cardGestures = useSimultaneousGestures(swipe, pinch);
  // The scroll view has its own two-finger pan and will take a pinch for a
  // scroll unless it is switched off for as long as the card is being held.
  const scrolling = useAnimatedProps(() => ({ scrollEnabled: !pushing.get() && !squeezing.get() && lifted.get() === 0 }));

  // While the card is zoomed, the scrolling page (which holds it) is raised
  // over the buttons and the scrubber, and everything but the card goes dark.
  // The page's text is cleared first: raised, it would sit on top of the bar.
  const raised = useAnimatedStyle(() => ({ zIndex: lifted.get() > 0 ? 20 : 0 }));
  const zoomDim = useAnimatedStyle(() => ({ opacity: clamp((zoom.get() - 1) * 1.5, 0, 0.86) }));

  // --- handing the preview card over to the main slot --------------------
  const handoff = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * The preview has landed exactly over the main card. Put the new card in
   * the main slot underneath it, give the art a few frames to be on screen
   * (the preview already decoded the same image at the same size, so it is a
   * cache hit), then drop the preview.
   */
  const commit = (target: number) => {
    slide.set(target);
    setIndex(target);
    onIndexChange?.(target);
    handoff.current = setTimeout(() => {
      shown.set(0);
      fly.set(0);
      current.set(target);
      busy.set(false);
      details.set(withTiming(1, { duration: 460, easing: Easing.out(Easing.quad) }));
      thud();
    }, 64);
  };
  const toTop = () => scroll.current?.scrollTo({ y: 0, animated: true });

  useEffect(
    () => () => {
      if (handoff.current) clearTimeout(handoff.current);
    },
    [],
  );

  const onGrab = () => {
    'worklet';
    if (busy.get() || swiping.get()) return false;
    holdScrubber(state);
    scheduleOnRN(grab);
    shown.set(withSpring(1, HOLD_SPRING));
    return true;
  };

  const onRelease = (target: number, tapped: boolean) => {
    'worklet';
    letGoScrubber(state);
    // A flick may leave the strip several cards short; it takes that much longer to get there.
    const far = Math.abs(target - pos.get());
    pos.set(withSpring(target, { ...SNAP_SPRING, duration: SNAP_SPRING.duration + 70 * far }));
    if (target === current.get()) {
      // Nothing new picked: the preview drops back into the lens.
      shown.set(withTiming(0, { duration: 220, easing: Easing.in(Easing.quad) }));
      return;
    }
    busy.set(true);
    details.set(withTiming(0, { duration: 110 }));
    scheduleOnRN(toTop);
    fly.set(
      // After a tap or a flick the strip needs a moment to bring the card under the lens.
      withDelay(
        tapped ? 150 : far > 0.75 ? 140 + 80 * far : 0,
        withTiming(1, { duration: 310, easing: Easing.bezier(0.3, 0.85, 0.25, 1) }, (done) => {
          if (done) scheduleOnRN(commit, target);
        }),
      ),
    );
  };

  useAnimatedReaction(
    () => clamp(Math.round(pos.get()), 0, cards.length - 1),
    (now, before) => {
      // While held, and while the strip coasts to where a flick sent it.
      if (before !== null && now !== before && (active.get() > 0.5 || busy.get())) scheduleOnRN(tick);
    },
  );
  useAnimatedReaction(
    () => {
      if (active.get() < 0.5) return 0;
      const p = pos.get();
      return p < -0.05 ? -1 : p > last + 0.05 ? 1 : 0;
    },
    (now, before) => {
      if (before !== null && now !== 0 && now !== before) scheduleOnRN(knock);
    },
  );

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });
  // The text belongs to the centred card: it thins out as that card leaves
  // and is back by the time the next one has settled.
  const detailsStyle = useAnimatedStyle(() => ({
    opacity:
      details.get() *
      (1 - clamp(Math.abs(slide.get() - current.get()) * 2.4, 0, 1)) *
      (presence ? presence.get() : 1) *
      // Gone early when the add sheet comes up, so no text is left under the card in the strip.
      (tucked ? 1 - clamp(tucked.get() * 3, 0, 1) : 1) *
      (1 - hush.get()),
  }));
  const arrive = useAnimatedStyle(() => ({ opacity: presence ? presence.get() : 1 }));

  const flip = (set: typeof setAdded) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    set((prev) => {
      const next = new Set(prev);
      if (next.has(card.id)) next.delete(card.id);
      else next.add(card.id);
      return next;
    });
  };
  const pressAdd = () => (onAdd ? onAdd(card) : flip(setAdded));
  const pressLeft = () => (left === 'heart' ? flip(setLoved) : onLeft?.());

  const isLoved = loved.has(card.id);
  const leftButton =
    left === 'heart'
      ? ({
          sf: isLoved ? 'heart.fill' : 'heart',
          ion: isLoved ? 'heart' : 'heart-outline',
          label: isLoved ? 'Remove from favourites' : 'Favourite',
          color: isLoved ? '#FF5C6C' : '#FFFFFF',
        } as const)
      : ({ sf: 'line.3.horizontal', ion: 'menu', label: 'Gallery', color: '#FFFFFF' } as const);
  const isAdded = !onAdd && added.has(card.id);
  const rightButton = isAdded
    ? ({ sf: 'checkmark', ion: 'checkmark', label: 'Added to binder', color: '#FFFFFF' } as const)
    : ({ sf: 'plus', ion: 'add', label: 'Add to binder', color: '#FFFFFF' } as const);

  // Scaled away, not faded: fading glass switches it off.
  const topButton = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - (tucked ? tucked.get() : 0) }],
  }));

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.ground, arrive]} pointerEvents="none">
        <Backdrop card={card} />
      </Animated.View>

      <Animated.ScrollView
        ref={scroll}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={raised}
        animatedProps={scrolling}
        contentContainerStyle={{ paddingTop: cardTop, paddingBottom: barBottom + LENS_H + 44 }}>
        <GestureDetector gesture={cardGestures}>
          <View style={[styles.cardRow, { height: cardH, marginBottom: CARD_TO_TEXT }]}>
            {[index - 1, index, index + 1].map((i) =>
              i < 0 || i > last || (i !== index && !settled) ? null : (
                <Slot
                  key={cards[i].id}
                  index={i}
                  slide={slide}
                  pitch={pitch}
                  left={(width - cardW) / 2}
                  tucked={tucked}
                  presence={presence}
                  vanish={vanish}
                  nudge={nudge}
                  zoomX={zoomX}
                  zoomY={zoomY}>
                  <FoilCard
                    card={cards[i]}
                    width={cardW}
                    rx={rx}
                    ry={ry}
                    foil={settled}
                    lift={presence}
                    zoom={i === index ? zoom : undefined}
                    onDisplay={i === index ? onReady : undefined}
                  />
                </Slot>
              ),
            )}
          </View>
        </GestureDetector>
        <Animated.View style={detailsStyle}>
          <Details card={card} />
        </Animated.View>
        <Animated.View pointerEvents="none" style={[styles.zoomDim, zoomDim]} />
      </Animated.ScrollView>

      <Animated.View pointerEvents="none" style={[styles.topFade, { height: insets.top + 56 }, arrive]}>
        <LinearGradient colors={['rgba(13,12,15,0.92)', 'rgba(13,12,15,0)']} style={StyleSheet.absoluteFill} />
      </Animated.View>
      {/* What scrolls under the bar melts into a blur instead of colliding with it. */}
      <Animated.View pointerEvents="none" style={[styles.bottomBlur, { height: barBottom + LENS_H + 46 }, arrive]}>
        <MaskedView
          style={StyleSheet.absoluteFill}
          maskElement={
            <LinearGradient colors={['transparent', '#000', '#000']} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
          }>
          <BlurView intensity={26} tint="dark" style={StyleSheet.absoluteFill} />
        </MaskedView>
      </Animated.View>

      <PreviewCard
        cards={cards}
        state={state}
        startIndex={startIndex}
        cardW={cardW}
        restY={restY}
        homeY={homeY}
        rx={rx}
        ry={ry}
      />

      <Scrubber
        cards={cards}
        state={state}
        bottom={barBottom}
        onGrab={onGrab}
        onRelease={onRelease}
        left={leftButton}
        onLeft={pressLeft}
        right={rightButton}
        onRight={pressAdd}
        glass={glass}
        presence={presence}
      />

      <Animated.View style={[styles.back, { top: insets.top + 7 }, topButton]}>
        <GlassButton label={top === 'back' ? 'Back' : 'Close'} onPress={onTop} size={42} shown={glass}>
          {top === 'back' ? (
            <Icon sf="chevron.left" ion="chevron-back" size={17} color="#FFFFFF" weight="semibold" />
          ) : (
            <Icon sf="xmark" ion="close" size={16} color="#FFFFFF" weight="semibold" />
          )}
        </GlassButton>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  ground: {
    ...StyleSheet.absoluteFill,
    backgroundColor: bd.bg,
  },
  // Wider than the screen on purpose: when the gallery shrinks this screen
  // into a strip, the colour still has to reach the strip's edges.
  backdrop: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '-80%',
    right: '-80%',
  },
  backdropArt: {
    ...StyleSheet.absoluteFill,
    opacity: 0.55,
  },
  backdropShade: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  slot: {
    position: 'absolute',
    top: 0,
  },
  // Above the dark layer, which is above the text.
  cardRow: {
    zIndex: 2,
  },
  // Far bigger than the screen, so it covers it wherever the page is scrolled to.
  zoomDim: {
    position: 'absolute',
    top: -3000,
    bottom: -3000,
    left: -400,
    right: -400,
    zIndex: 1,
    backgroundColor: '#000',
  },
  topFade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  bottomBlur: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  back: {
    position: 'absolute',
    left: 17,
  },
});
