import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { Card } from './data';
import { PERSPECTIVE } from './foil-card';
import { GlassSurface } from './glass';
import { clamp, type ScrubState } from './scrub';
import { CARD_ASPECT, CARD_RADIUS } from './theme';

/** The preview is the main card at this scale. */
export const PREVIEW_SCALE = 0.63;
/** How far the glass plate shows around the preview, in points on screen. */
const PLATE_PAD = 6;

/**
 * One card's face in the preview. Only the card under the lens is opaque;
 * the rest wait at zero. A new card fades in a beat after the lens reaches
 * it, so a fast scrub shows the bare glass plate rather than a flicker of art.
 */
type FaceProps = { card: Card; index: number; last: number; state: ScrubState; radius: number; startOn: boolean };

function Face({ card, index, last, state, radius, startOn }: FaceProps) {
  const opacity = useSharedValue(startOn ? 1 : 0);

  useAnimatedReaction(
    () => clamp(Math.round(state.pos.get()), 0, last) === index,
    (on, was) => {
      if (was === null) {
        // Mounted with the lens already on it (a fast scrub got here first).
        if (on && !startOn) opacity.set(withTiming(1, { duration: 150 }));
        return;
      }
      if (on === was) return;
      opacity.set(on ? withDelay(70, withTiming(1, { duration: 150 })) : withTiming(0, { duration: 80 }));
    },
  );

  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return (
    <Animated.View style={[styles.face, { borderRadius: radius }, style]}>
      <Image source={card.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={0} allowDownscaling={false} />
    </Animated.View>
  );
}

type Props = {
  cards: Card[];
  state: ScrubState;
  /** The card under the lens when the screen opens. */
  startIndex: number;
  /** Width of the main card; the preview is built at that size and scaled down, so it lands sharp. */
  cardW: number;
  /** Screen y of the preview's centre while scrubbing. */
  restY: number;
  /** Screen y of the main card's centre (it scrolls). */
  homeY: SharedValue<number>;
  /** The main card's tilt, which the preview eases into as it lands. */
  rx: SharedValue<number>;
  ry: SharedValue<number>;
};

/**
 * The card that pops out of the lens while you scrub. It trails the finger
 * and swings with the scrub speed like something held by its bottom edge;
 * on release it flies up into the main card's place.
 */
export function PreviewCard({ cards, state, startIndex, cardW, restY, homeY, rx, ry }: Props) {
  const { width } = useWindowDimensions();
  const cardH = cardW * CARD_ASPECT;
  const radius = cardW * CARD_RADIUS;
  const pad = PLATE_PAD / PREVIEW_SCALE;
  const last = cards.length - 1;
  /** From here the preview grows: roughly where the lens is. */
  const rise = (cardH * PREVIEW_SCALE) / 2 + 30;

  // Only the faces around the lens exist. A binder can hold dozens of cards,
  // and a full-size image for each is a lot to stand up when the screen opens.
  const [near, setNear] = useState(startIndex);
  useAnimatedReaction(
    () => clamp(Math.round(state.pos.get()), 0, last),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setNear, now);
    },
  );

  const body = useAnimatedStyle(() => {
    const shown = state.shown.get();
    const fly = state.fly.get();
    const v = state.vel.get();
    const swing = (1 - fly) * shown;
    return {
      transform: [
        { translateX: clamp(v * 3.2, -18, 18) * swing },
        { translateY: (1 - shown) * rise + (homeY.get() - restY) * fly },
        { perspective: PERSPECTIVE },
        { rotateX: `${rx.get() * fly}deg` },
        { rotateY: `${clamp(v * 3, -18, 18) * swing + ry.get() * fly}deg` },
        { rotateZ: `${clamp(v * 1.3, -7, 7) * swing}deg` },
        // Hidden by size, not opacity: fading a parent would switch the glass plate off.
        { scale: interpolate(shown, [0, 0.03, 1], [0.001, 0.3, 1], 'clamp') * (PREVIEW_SCALE + (1 - PREVIEW_SCALE) * fly) },
      ],
    };
  });
  // The main card has no plate, and glass can't be faded out. So as the
  // preview lands the plate draws in until it is hidden behind the card.
  const plate = useAnimatedStyle(() => {
    const fly = state.fly.get();
    return {
      transform: [
        { scaleX: interpolate(fly, [0.3, 0.95], [1, cardW / (cardW + 2 * pad) - 0.012], 'clamp') },
        { scaleY: interpolate(fly, [0.3, 0.95], [1, cardH / (cardH + 2 * pad) - 0.012], 'clamp') },
      ],
    };
  });
  const faces = useAnimatedStyle(() => ({
    opacity: interpolate(state.shown.get(), [0, 0.4], [0, 1], 'clamp'),
  }));

  return (
    // A plain parent flattens the tilted card onto the screen plane. Without it
    // the half that leans away sorts behind the page and gets sliced off.
    <View style={StyleSheet.absoluteFill} pointerEvents="none" collapsable={false}>
      <Animated.View
        style={[styles.body, { left: (width - cardW) / 2, top: restY - cardH / 2, width: cardW, height: cardH }, body]}>
        <Animated.View style={[styles.plate, { top: -pad, left: -pad, right: -pad, bottom: -pad }, plate]}>
          <GlassSurface style={[StyleSheet.absoluteFill, { borderRadius: radius + pad * 0.8 }]} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, faces]}>
          {cards.map((card, i) =>
            Math.abs(i - near) > 1 ? null : (
              <Face
                key={card.id}
                card={card}
                index={i}
                last={last}
                state={state}
                radius={radius}
                startOn={i === startIndex}
              />
            ),
          )}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    position: 'absolute',
  },
  plate: {
    position: 'absolute',
  },
  face: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    borderCurve: 'continuous',
  },
});
