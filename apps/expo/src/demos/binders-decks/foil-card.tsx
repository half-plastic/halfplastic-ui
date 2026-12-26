import { Canvas, Fill, ImageShader, Shader, useImage } from '@shopify/react-native-skia';
import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import type { Card } from './data';
import { FOIL_EFFECT, rgb } from './foil';
import { CARD_ASPECT, CARD_RADIUS, RARITY } from './theme';

/** Degrees of tilt that count as "fully tilted" for the foil. */
const TILT_FULL = 16;
export const PERSPECTIVE = 900;
/**
 * A card is a sheet, not a slab: its edge is a sliver of pale stock that only
 * just shows on the side leaning towards you.
 */
const THICKNESS = 3;
/** How far the shadow slides out from under the card as it tilts. */
const SHADOW_REACH = 20;

type Tilt = { rx: SharedValue<number>; ry: SharedValue<number> };

/** The glitter and sheen, drawn by one shader over the card. */
function Foil({ card, width, height, rx, ry }: { card: Card; width: number; height: number } & Tilt) {
  const art = useImage(card.thumb);
  const gain = useSharedValue(0);
  const look = RARITY[card.rarity];
  const tint = rgb(card.glow);

  useEffect(() => {
    if (art) gain.set(withTiming(1, { duration: 520 }));
  }, [art, gain]);

  const uniforms = useDerivedValue(() => ({
    uRes: [width, height],
    uRadius: width * CARD_RADIUS,
    uTilt: [ry.get() / TILT_FULL, -rx.get() / TILT_FULL],
    uFoil: look.foil,
    uRainbow: look.rainbow,
    uGain: gain.get(),
    uTint: tint,
  }));

  if (!art || !FOIL_EFFECT) return null;
  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Fill>
        <Shader source={FOIL_EFFECT} uniforms={uniforms}>
          <ImageShader image={art} fit="fill" rect={{ x: 0, y: 0, width, height }} />
        </Shader>
      </Fill>
    </Canvas>
  );
}

type Props = Tilt & {
  card: Card;
  width: number;
  /** The card's art is on screen. */
  onDisplay?: () => void;
  /** Leave the foil off for now (it costs a canvas; a screen that is still opening can do without). */
  foil?: boolean;
  /** 0 → 1 lifts the card off the page: at 0 it casts no shadow, like a tile lying flat. */
  lift?: SharedValue<number>;
  /** Pinch zoom: 1 is life size. */
  zoom?: SharedValue<number>;
};

/**
 * The card on show: a thin sheet that tilts in 3D, with foil that answers the
 * tilt (and draws the edge's catch-light), a sliver of card stock along the
 * near edge and a soft shadow that slides out the far side.
 */
export function FoilCard({ card, width, rx, ry, onDisplay, foil = true, lift, zoom }: Props) {
  const height = width * CARD_ASPECT;
  const radius = width * CARD_RADIUS;

  const tilt = useAnimatedStyle(() => {
    // Lying flat it is an ordinary 2D view. That is not just tidier: a view
    // with perspective is redrawn at 1x by iOS whenever a parent is scaled,
    // so a flat card must not carry one (see Slot in cards-view).
    // The zoom is part of the card's own transform for the same reason: put on
    // a parent, it would blur a card that is still tilted.
    const scale = zoom ? zoom.get() : 1;
    if (Math.abs(rx.get()) < 0.01 && Math.abs(ry.get()) < 0.01) return { transform: [{ scale }] };
    return {
      transform: [{ perspective: PERSPECTIVE }, { rotateX: `${rx.get()}deg` }, { rotateY: `${ry.get()}deg` }, { scale }],
    };
  });
  const shadow = useAnimatedStyle(() => ({
    opacity: lift ? lift.get() : 1,
    transform: [
      { translateX: -SHADOW_REACH * Math.sin((ry.get() * Math.PI) / 180) },
      { translateY: 8 + SHADOW_REACH * Math.sin((rx.get() * Math.PI) / 180) },
    ],
  }));
  const edge = useAnimatedStyle(() => ({
    transform: [
      { translateX: -THICKNESS * Math.sin((ry.get() * Math.PI) / 180) },
      { translateY: THICKNESS * Math.sin((rx.get() * Math.PI) / 180) },
    ],
  }));

  return (
    <Animated.View style={[{ width, height }, tilt]}>
      <Animated.View style={[styles.shadow, { borderRadius: radius }, shadow]} />
      <Animated.View style={[styles.edge, { borderRadius: radius }, edge]} />
      <View style={[styles.face, { borderRadius: radius }]}>
        {/* Not shrunk to the view's size: zoomed in, the extra pixels are what you came for. */}
        <Image
          source={card.image}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={0}
          allowDownscaling={false}
          onDisplay={onDisplay}
        />
        {foil ? <Foil key={card.id} card={card} width={width} height={height} rx={rx} ry={ry} /> : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    position: 'absolute',
    top: 6,
    left: 6,
    right: 6,
    bottom: 6,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(0,0,0,0.3)',
    boxShadow: '0 6 22 2 rgba(0,0,0,0.5)',
  },
  edge: {
    ...StyleSheet.absoluteFill,
    borderCurve: 'continuous',
    backgroundColor: '#6F6C67',
  },
  face: {
    flex: 1,
    overflow: 'hidden',
    borderCurve: 'continuous',
    backgroundColor: '#15141A',
  },
});
