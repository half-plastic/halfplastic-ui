import { Image } from 'expo-image';
import { memo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedReaction, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { T } from './bits';
import { listingDates, money, type Listing, type Stay } from './data';
import { ab } from './theme';

/** The photo's shape in the app: a little wider than tall. */
const SHAPE = 327 / 344;

interface Props {
  listing: Listing;
  width: number;
  stay: Stay;
  /** The whole stay's price, or one night's. */
  total: boolean;
  saved: boolean;
  onSave: (id: string) => void;
}

/** A home: photos to leaf through, and what it is called and costs. */
export const ListingCard = memo(function ListingCard({ listing, width, stay, total, saved, onSave }: Props) {
  const height = width * SHAPE;
  const x = useSharedValue(0);
  const [near, setNear] = useState(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    x.set(e.contentOffset.x / width);
  });
  // The next photo is made as this one crosses the middle, not once it has stopped.
  useAnimatedReaction(
    () => Math.round(x.get()),
    (page, before) => {
      if (before !== null && page !== before) scheduleOnRN(setNear, page);
    },
  );
  const dates = listingDates(listing, stay);

  return (
    <View style={{ width }}>
      <View style={[styles.photos, { height }]}>
        <Animated.ScrollView
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={onScroll}
          accessibilityLabel={`Photos of ${listing.title}`}>
          {listing.photos.map((photo, i) => (
            <View key={i} style={{ width, height, backgroundColor: ab.tile }}>
              {Math.abs(i - near) <= 2 ? <Image source={photo} style={StyleSheet.absoluteFill} contentFit="cover" /> : null}
            </View>
          ))}
        </Animated.ScrollView>
        <View style={styles.dots} pointerEvents="none">
          {listing.photos.map((_, i) => (
            <Dot key={i} index={i} x={x} />
          ))}
        </View>
        <Pressable
          onPress={() => onSave(listing.id)}
          hitSlop={8}
          style={styles.heart}
          accessibilityRole="button"
          accessibilityState={{ selected: saved }}
          accessibilityLabel={`Save ${listing.title}`}>
          <View style={StyleSheet.absoluteFill}>
            <Icon sf="heart.fill" ion="heart" size={28} color={saved ? '#FF385C' : 'rgba(0,0,0,0.5)'} />
          </View>
          <Icon sf="heart" ion="heart-outline" size={28} color="#FFFFFF" />
        </Pressable>
      </View>
      <View style={styles.titleRow}>
        <T size={15} weight="medium" line={21} style={styles.title}>
          {listing.title}
        </T>
        <Icon sf="star.fill" ion="star" size={12} color={ab.text} />
        <T size={15} line={21}>
          {listing.rating}
        </T>
      </View>
      <T size={15} line={21} color={ab.soft}>
        {listing.spot}
      </T>
      <T size={15} line={21} color={ab.soft}>
        {dates.text}
      </T>
      <T size={15} line={21} style={styles.price}>
        <T size={15} weight="semibold">
          {money(total ? listing.night * dates.nights : listing.night)}
        </T>
        {total ? ' total before taxes' : ' night'}
      </T>
    </View>
  );
});

function Dot({ index, x }: { index: number; x: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const off = Math.abs(x.get() - index);
    return { opacity: interpolate(off, [0, 1], [1, 0.62], 'clamp'), transform: [{ scale: interpolate(off, [0, 2, 3, 4], [1, 1, 0.84, 0.68], 'clamp') }] };
  });
  return <Animated.View style={[styles.dot, style]} />;
}

const styles = StyleSheet.create({
  photos: { borderRadius: 12, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: ab.tile },
  dots: { position: 'absolute', left: 0, right: 0, bottom: 11.5, flexDirection: 'row', justifyContent: 'center', gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFFFFF' },
  heart: { position: 'absolute', right: 14, top: 13, width: 28, height: 28 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 11.5 },
  title: { flex: 1 },
  price: { marginTop: 5.5, textDecorationLine: 'underline' },
});
