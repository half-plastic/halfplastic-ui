import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { ArchivedBy, PlusTick, T } from './bits';
import type { Piece } from './data';
import { placeOf, stepAside, type Flight } from './flight';
import { ar, RADIUS, type Layout } from './theme';

type CardProps = {
  piece: Piece;
  index: number;
  layout: Layout;
  scrollY: SharedValue<number>;
  flight: Flight;
  collected: boolean;
  onReady: (index: number) => void;
  onOpen: (index: number) => void;
  onCollect: (id: string) => void;
};

/**
 * One panel of the feed. There is a single card per object, and each hops
 * ahead to its next turn while it is thousands of points off screen, so the
 * feed never ends and never has anything left to load.
 */
export const Card = memo(function Card({ piece, index, layout, scrollY, flight, collected, onReady, onOpen, onCollect }: CardProps) {
  const { shown, place, box } = flight;
  const style = useAnimatedStyle(() => {
    const at = placeOf(index, scrollY.get(), layout);
    const b = box.get();
    // The page covers the card it came from, all but its square sides where the page has round corners.
    const under = shown.get() && at === place.get() && b.clip <= layout.feedTop;
    return {
      opacity: under ? 0 : 1,
      transform: [{ translateY: at + (shown.get() ? stepAside(at, place.get(), b, layout.card) : 0) }],
    };
  });
  return (
    <Animated.View style={[styles.card, { height: layout.card }, style]}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPressIn={() => onReady(index)}
        onPress={() => onOpen(index)}
        accessibilityRole="button"
        accessibilityLabel={`${piece.name}, archived by ${piece.by}`}
      />
      <Image
        source={piece.image}
        pointerEvents="none"
        contentFit="contain"
        style={[styles.picture, { width: layout.picture, height: layout.picture, left: (layout.W - layout.picture) / 2, top: layout.objectInCard - layout.picture / 2 }]}
      />
      <Footer piece={piece} collected={collected} onCollect={onCollect} />
    </Animated.View>
  );
});

/** The small name and the round button at the foot of a card. */
export function Footer({ piece, collected, onCollect }: Pick<CardProps, 'piece' | 'collected' | 'onCollect'>) {
  const disc = useAnimatedStyle(() => ({
    backgroundColor: withTiming(collected ? ar.ink : ar.button, { duration: 180 }),
    transform: [{ scale: withSpring(1, { mass: 1, stiffness: 420, damping: 18, velocity: collected ? 5 : 0 }) }],
  }));
  return (
    <View style={styles.footer} pointerEvents="box-none">
      <View style={styles.words} pointerEvents="none">
        <T size={12} color={ar.name} numberOfLines={1}>
          {piece.name}
        </T>
        <ArchivedBy name={piece.by} size={10} />
      </View>
      <Pressable
        onPress={() => onCollect(piece.id)}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={`Collect ${piece.name}`}
        accessibilityState={{ selected: collected }}>
        <Animated.View style={[styles.disc, disc]}>
          <PlusTick on={collected} size={18} plus={ar.ink} tick="#FFFFFF" />
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    backgroundColor: ar.panel,
    borderRadius: RADIUS,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  picture: { position: 'absolute' },
  footer: { position: 'absolute', left: 30, right: 35, bottom: 36, height: 37, flexDirection: 'row', alignItems: 'center', gap: 16 },
  words: { flex: 1, gap: 5 },
  disc: { width: 37, height: 37, borderRadius: 18.5, alignItems: 'center', justifyContent: 'center' },
});
