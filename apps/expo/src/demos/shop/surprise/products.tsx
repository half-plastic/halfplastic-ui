import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDecay,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { T } from '../bits';
import { money } from '../theme';
import { tileBounds, tileCentre } from './board-map';
import { productsOf, type Gift } from './data';
import { DIVE, NEAR, su, tile } from './theme';

/** Milliseconds the products take to come out, one tile's share of that, and how much later each step from the middle starts. */
const BLOOM = DIVE.in * (1 - DIVE.board);
const ONE = 262;
const STEP = 74;

const OUT = Easing.out(Easing.quad);

/** What is left of a throw's speed after a millisecond, and the most of it that is taken past an end (points a second). */
const DRAG = 0.9972;
const FASTEST = 1400;

type Props = {
  collection: number;
  dive: SharedValue<number>;
  /** Whether it takes touches: not while it is only waiting, nor on its way out. */
  live: boolean;
  saved: ReadonlySet<string>;
  onSave: (id: string) => void;
};

/** What is in a collection: a board of its own, four columns wide. Mounted ahead of time, with every tile at nothing. */
export function Products({ collection, dive, live, saved, onSave }: Props) {
  const gifts = productsOf(collection);
  const bounds = tileBounds(gifts.length);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const fromX = useSharedValue(0);
  const fromY = useSharedValue(0);
  const swiped = useSharedValue(false);

  const pull = (v: number, min: number, max: number) => {
    'worklet';
    if (v < min) return min - 90 * (1 - 1 / ((min - v) / 160 + 1));
    if (v > max) return max + 90 * (1 - 1 / ((v - max) / 160 + 1));
    return v;
  };

  /**
   * Lets go of one axis. A throw that would run past the end springs to the
   * end instead: a decay's own rubber band is so soft at speed that it carries
   * every picture off the screen first.
   */
  const throwTo = (axis: SharedValue<number>, velocity: number, min: number, max: number) => {
    'worklet';
    const at = axis.get();
    const lands = at + velocity / (1000 * (1 - DRAG));
    if (lands >= min && lands <= max && at >= min && at <= max) {
      axis.set(withDecay({ velocity, deceleration: DRAG }));
      return;
    }
    const end = Math.max(min, Math.min(max, lands));
    axis.set(withSpring(end, { mass: 1, stiffness: 120, damping: 22, velocity: Math.max(-FASTEST, Math.min(FASTEST, velocity)) }));
  };

  const pan = usePanGesture({
    minDistance: 4,
    onBegin: () => {
      'worklet';
      swiped.set(false);
      cancelAnimation(x);
      cancelAnimation(y);
    },
    onActivate: () => {
      'worklet';
      swiped.set(true);
      fromX.set(x.get());
      fromY.set(y.get());
    },
    onUpdate: (e) => {
      'worklet';
      x.set(pull(fromX.get() - e.translationX, bounds.minX, bounds.maxX));
      y.set(pull(fromY.get() - e.translationY, bounds.minY, bounds.maxY));
    },
    onDeactivate: (e) => {
      'worklet';
      throwTo(x, -e.velocityX, bounds.minX, bounds.maxX);
      throwTo(y, -e.velocityY, bounds.minY, bounds.maxY);
    },
  });

  const toMiddle = (i: number) => {
    if (swiped.get()) return;
    const at = tileCentre(i);
    x.set(withSpring(at.x, { mass: 1, stiffness: 120, damping: 22 }));
    y.set(withSpring(Math.max(bounds.minY, Math.min(bounds.maxY, at.y)), { mass: 1, stiffness: 120, damping: 22 }));
  };

  return (
    <GestureDetector gesture={pan}>
      <View
        style={StyleSheet.absoluteFill}
        collapsable={false}
        pointerEvents={live ? 'auto' : 'none'}
        accessibilityElementsHidden={!live}
        importantForAccessibility={live ? 'auto' : 'no-hide-descendants'}>
        {gifts.map((gift, i) => (
          <Tile
            key={gift.id}
            gift={gift}
            index={i}
            x={x}
            y={y}
            dive={dive}
            saved={saved.has(gift.id)}
            onSave={() => {
              if (!swiped.get()) onSave(gift.id);
            }}
            onPress={() => toMiddle(i)}
          />
        ))}
      </View>
    </GestureDetector>
  );
}

type TileProps = {
  gift: Gift;
  index: number;
  x: SharedValue<number>;
  y: SharedValue<number>;
  dive: SharedValue<number>;
  saved: boolean;
  onSave: () => void;
  onPress: () => void;
};

const Tile = memo(
  function Tile({ gift, index, x, y, dive, saved, onSave, onPress }: TileProps) {
    const { width: W, height: H } = useWindowDimensions();
    const at = tileCentre(index);

    const look = useDerivedValue(() => {
      const dx = at.x - x.get();
      const dy = at.y - y.get();
      const steps = Math.min(2.4, Math.hypot(dx, dy) / tile.pitch);
      const ms = ((dive.get() - DIVE.board) / (1 - DIVE.board)) * BLOOM;
      const t = OUT(Math.max(0, Math.min(1, (ms - steps * STEP) / ONE)));
      const near = Math.max(0, 1 - Math.hypot(dx, dy) / (tile.pitch * 0.82));
      return { dx, dy, t, scale: t * (1 + NEAR * near * near * (3 - 2 * near)) };
    });
    const style = useAnimatedStyle(() => {
      const { dx, dy, t, scale } = look.get();
      // Off the screen it needn't be drawn, nor moved for real.
      const away = Math.abs(dx) > W / 2 + tile.size || Math.abs(dy) > H / 2 + tile.size;
      return {
        opacity: away ? 0 : Math.min(1, t * 1.05),
        transform: [{ translateX: dx }, { translateY: dy }, { scale: Math.max(0.001, scale) }],
      };
    });

    return (
      <Animated.View style={[styles.tile, { left: (W - tile.size) / 2, top: (H - tile.size) / 2 }, style]}>
        <Pressable onPress={onPress} style={styles.face} accessibilityRole="button" accessibilityLabel={`${gift.title}, ${money(gift.price)}`}>
          <Image source={gift.picture} style={StyleSheet.absoluteFill} contentFit="cover" />
          <View style={styles.pill}>
            <T size={9.9} weight="semibold" color="#FFFFFF">
              {money(gift.price)}
            </T>
          </View>
        </Pressable>
        <Pressable
          onPress={onSave}
          hitSlop={7}
          style={({ pressed }) => [styles.heart, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityState={{ selected: saved }}
          accessibilityLabel={saved ? `Remove ${gift.title} from saved` : `Save ${gift.title}`}>
          <Icon sf={saved ? 'heart.fill' : 'heart'} ion={saved ? 'heart' : 'heart-outline'} size={14.5} color="#FFFFFF" weight="medium" />
        </Pressable>
      </Animated.View>
    );
  },
  (a, b) => a.gift === b.gift && a.saved === b.saved && a.index === b.index,
);

const styles = StyleSheet.create({
  tile: { position: 'absolute', width: tile.size, height: tile.size },
  face: { flex: 1, borderRadius: tile.radius, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: '#E6E6E7' },
  pill: { position: 'absolute', left: 10, top: 10, height: 15.6, borderRadius: 7.8, paddingHorizontal: 5.6, justifyContent: 'center', backgroundColor: su.pill },
  heart: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    width: 27,
    height: 27,
    borderRadius: 13.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: su.heart,
  },
  pressed: { opacity: 0.6 },
});
