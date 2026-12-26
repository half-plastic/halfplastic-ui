import { Image } from 'expo-image';
import type { SFSymbol } from 'expo-symbols';
import type { ComponentProps } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import type { Card } from './data';
import { GlassButton, GlassSurface } from './glass';
import { MaskedView } from './masked';
import {
  BAR_BUTTON,
  BAR_GAP,
  BAR_SIDE,
  clamp,
  GRAB_PAD,
  LENS_H,
  LENS_MAG,
  LENS_RADIUS,
  LENS_W,
  PILL_ACTIVE_SCALE,
  PILL_H,
  PITCH,
  REST_SPREAD,
  SCRUB_GAIN,
  THUMB_H,
  THUMB_RADIUS,
  THUMB_W,
  type ScrubState,
} from './scrub';
import { CARD_ASPECT } from './theme';

/** A finger that travels less than this was a tap. */
const TAP_SLOP = 6;
/** A flick coasts on, but never further than this many cards. */
const MAX_COAST = 5;
/** Pulled past either end, the strip gives this much of a card at the very most. */
const END_GIVE = 0.2;

/** How far past an end the strip sits when the finger has gone `over` cards past it. */
function pastEnd(over: number) {
  'worklet';
  return END_GIVE * (1 - Math.exp((-over * 0.4) / END_GIVE));
}

/**
 * A window onto the card's art. The art fills the top half of a Lorcana card,
 * so the thumbnail is the card image, oversized and slid up behind a clip.
 */
function ArtThumb({ card, width, height, radius }: { card: Card; width: number; height: number; radius: number }) {
  // Zoomed in far enough to leave the cost badge in the corner out of frame.
  const w = width * 1.35;
  const h = w * CARD_ASPECT;
  return (
    <View style={[styles.thumb, { width, height, borderRadius: radius }]}>
      <Image
        source={card.thumb}
        style={{
          position: 'absolute',
          width: w,
          height: h,
          left: (width - w) / 2,
          top: height / 2 - h * 0.335,
        }}
        contentFit="cover"
        transition={0}
      />
    </View>
  );
}

function StripThumb({ card, index, state, centre }: { card: Card; index: number; state: ScrubState; centre: number }) {
  const style = useAnimatedStyle(() => {
    const d = index - state.pos.get();
    // At rest the neighbours stand clear of the lens; held, the strip closes up.
    const spread = REST_SPREAD * (1 - state.active.get()) * clamp(d, -1, 1);
    return { transform: [{ translateX: d * PITCH + spread }] };
  });
  return (
    <Animated.View style={[styles.slot, { left: centre - THUMB_W / 2, top: (PILL_H - THUMB_H) / 2 }, style]}>
      <ArtThumb card={card} width={THUMB_W} height={THUMB_H} radius={THUMB_RADIUS} />
    </Animated.View>
  );
}

const LENS_THUMB_W = THUMB_W * LENS_MAG;

/**
 * The same strip again, drawn at the lens's magnification and clipped to it.
 * It stops at the first and last card: when the strip is pulled past an end
 * the lens keeps that card whole, rather than sliding it out and showing the
 * empty lens behind.
 */
function LensThumb({ card, index, last, state }: { card: Card; index: number; last: number; state: ScrubState }) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: (index - clamp(state.pos.get(), 0, last)) * PITCH * LENS_MAG }],
  }));
  return (
    <Animated.View style={[styles.slot, { left: (LENS_W - LENS_THUMB_W) / 2, top: 0 }, style]}>
      <ArtThumb card={card} width={LENS_THUMB_W} height={LENS_H} radius={THUMB_RADIUS * LENS_MAG} />
    </Animated.View>
  );
}

type Props = {
  cards: Card[];
  state: ScrubState;
  /** Distance from the bottom of the screen to the bottom of the lens. */
  bottom: number;
  /** Worklet: the finger came up with `target` under the lens. */
  onRelease: (target: number, tapped: boolean) => void;
  /** Worklet: the finger went down. Return false to ignore the touch. */
  onGrab: () => boolean;
  left: BarButton;
  onLeft?: () => void;
  right: BarButton;
  onRight?: () => void;
  /** Pass a boolean to have the glass materialise and dissolve (see GlassSurface). */
  glass?: boolean;
  /** 0 → 1 fades in what is not glass. */
  presence?: SharedValue<number>;
};

/** One of the round buttons at either end of the bar. */
export type BarButton = {
  sf: SFSymbol;
  ion: IoniconName;
  label: string;
  color: string;
};
type IoniconName = ComponentProps<typeof Icon>['ion'];

/**
 * The bar along the bottom: a glass pill of thumbnails that slide under a
 * magnifying lens. Drag it to scrub through the cards, tap one to jump to it.
 */
export function Scrubber({
  cards,
  state,
  bottom,
  onRelease,
  onGrab,
  left,
  onLeft,
  right,
  onRight,
  glass,
  presence,
}: Props) {
  const { width } = useWindowDimensions();
  const pillW = width - 2 * (BAR_SIDE + BAR_BUTTON + BAR_GAP);
  const last = cards.length - 1;

  const start = useSharedValue(0);
  const moved = useSharedValue(0);
  const downX = useSharedValue(0);
  const ignored = useSharedValue(false);

  const pan = usePanGesture({
    minDistance: 0,
    maxPointers: 1,
    onBegin: (e) => {
      'worklet';
      const ok = onGrab();
      ignored.set(!ok);
      if (!ok) return;
      start.set(state.pos.get());
      moved.set(0);
      downX.set(e.x);
    },
    onUpdate: (e) => {
      'worklet';
      if (ignored.get()) return;
      moved.set(Math.max(moved.get(), Math.abs(e.translationX)));
      let p = start.get() - (e.translationX * SCRUB_GAIN) / (PITCH * PILL_ACTIVE_SCALE);
      // Past either end the strip gives a little and then holds, however far the finger goes.
      if (p < 0) p = -pastEnd(-p);
      else if (p > last) p = last + pastEnd(p - last);
      state.pos.set(p);
    },
    onFinalize: () => {
      'worklet';
      if (ignored.get()) return;
      const tapped = moved.get() < TAP_SLOP;
      let target: number;
      if (tapped) {
        const dx = downX.get() - pillW / 2;
        const steps = Math.abs(dx) <= LENS_W / 2 ? 0 : Math.max(1, Math.round((Math.abs(dx) - REST_SPREAD) / PITCH));
        target = Math.round(state.pos.get()) + Math.sign(dx) * steps;
      } else {
        // Let go slowly and it settles on the nearest card. Flick it and it
        // coasts on for a few more.
        const v = state.vel.get();
        const carry = v * 0.07 + Math.sign(v) * Math.max(0, Math.abs(v) - 4) * 0.11;
        target = Math.round(state.pos.get() + clamp(carry, -MAX_COAST, MAX_COAST));
      }
      onRelease(clamp(target, 0, last), tapped);
    },
  });

  const pill = useAnimatedStyle(() => {
    const s = interpolate(state.active.get(), [0, 1], [1, PILL_ACTIVE_SCALE]);
    return { transform: [{ scale: s }] };
  });
  const lit = useAnimatedStyle(() => ({ opacity: state.active.get() }));
  const solid = useAnimatedStyle(() => ({
    opacity: presence ? presence.get() : 1,
  }));

  return (
    <View style={[styles.bar, { bottom: bottom - GRAB_PAD }]} pointerEvents="box-none">
      <GlassButton label={left.label} onPress={onLeft} size={BAR_BUTTON} shown={glass}>
        <Icon sf={left.sf} ion={left.ion} size={23} color={left.color} weight="regular" />
      </GlassButton>

      <GestureDetector gesture={pan}>
        <View style={[styles.track, { width: pillW }]}>
          <Animated.View style={[styles.pill, pill]}>
            <GlassSurface style={styles.pillGlass} shown={glass} />
            <Animated.View style={[styles.pillLit, lit]} />
            <Animated.View style={[StyleSheet.absoluteFill, solid]}>
              <MaskedView
                style={StyleSheet.absoluteFill}
                maskElement={
                  <LinearGradient
                    colors={['transparent', '#000', '#000', 'transparent']}
                    locations={[0.02, 0.15, 0.85, 0.98]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFill}
                  />
                }>
                {cards.map((card, i) => (
                  <StripThumb key={card.id} card={card} index={i} state={state} centre={pillW / 2} />
                ))}
              </MaskedView>
            </Animated.View>
          </Animated.View>

          <Animated.View style={[styles.lens, { left: (pillW - LENS_W) / 2 }, solid]} pointerEvents="none">
            <View style={styles.lensClip}>
              {cards.map((card, i) => (
                <LensThumb key={card.id} card={card} index={i} last={last} state={state} />
              ))}
            </View>
            <View style={styles.lensRim} />
          </Animated.View>
        </View>
      </GestureDetector>

      <GlassButton label={right.label} onPress={onRight} size={BAR_BUTTON} shown={glass}>
        <Icon sf={right.sf} ion={right.ion} size={22} color={right.color} weight="regular" />
      </GlassButton>
    </View>
  );
}

/** Springs the scrubber uses; shared so the preview moves in step with it. */
export const HOLD_SPRING = { duration: 260, dampingRatio: 0.82 } as const;
export const SNAP_SPRING = { duration: 420, dampingRatio: 0.86 } as const;

/** Worklet helpers for the press state, so the screen doesn't repeat them. */
export function holdScrubber(state: ScrubState) {
  'worklet';
  state.active.set(withSpring(1, HOLD_SPRING));
}
export function letGoScrubber(state: ScrubState) {
  'worklet';
  state.active.set(withTiming(0, { duration: 240 }));
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: BAR_SIDE,
    right: BAR_SIDE,
    height: LENS_H + 2 * GRAB_PAD,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  // Taller than what it shows: the extra is just somewhere to put a thumb.
  track: {
    height: LENS_H + 2 * GRAB_PAD,
    justifyContent: 'center',
  },
  pill: {
    height: PILL_H,
    borderRadius: PILL_H / 2,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  pillGlass: {
    ...StyleSheet.absoluteFill,
    borderRadius: PILL_H / 2,
  },
  pillLit: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.09)',
  },
  slot: {
    position: 'absolute',
  },
  thumb: {
    overflow: 'hidden',
    borderCurve: 'continuous',
    backgroundColor: '#1F1E24',
  },
  lens: {
    position: 'absolute',
    top: GRAB_PAD,
    width: LENS_W,
    height: LENS_H,
    borderRadius: LENS_RADIUS,
    borderCurve: 'continuous',
    boxShadow: '0 3 10 rgba(0,0,0,0.4)',
  },
  lensClip: {
    ...StyleSheet.absoluteFill,
    borderRadius: LENS_RADIUS,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#1F1E24',
  },
  lensRim: {
    ...StyleSheet.absoluteFill,
    borderRadius: LENS_RADIUS,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: 'rgba(232,238,244,0.56)',
    boxShadow: 'inset 0 0 6 rgba(255,255,255,0.3)',
  },
});
