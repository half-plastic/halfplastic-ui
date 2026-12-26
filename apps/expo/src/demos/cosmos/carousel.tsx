import { Image } from 'expo-image';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useEffect } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedRef, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { Dots, T } from './bits';
import type { Brand } from './data';
import { co } from './theme';

const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();

/** The neighbours stand back a little and fade towards the page. */
const SHRINK = 0.084;
const FADE = 0.5;
/** Between two cards at full size. */
const APART = 2;

type Props = { brands: Brand[]; start: number; onShop: (brand: Brand) => void };

export function Carousel({ brands, start, onShop }: Props) {
  const { width: W } = useWindowDimensions();
  const size = Math.round(W * 0.841);
  const pitch = size + APART;
  const at = useSharedValue(start);
  const scroller = useAnimatedRef<Animated.ScrollView>();

  const onScroll = useAnimatedScrollHandler((e) => {
    at.set(e.contentOffset.x / pitch);
  });
  // `contentOffset` alone is ignored now and then on the first layout.
  useEffect(() => {
    scroller.current?.scrollTo({ x: start * pitch, animated: false });
  }, [scroller, start, pitch]);

  return (
    <View>
      <Animated.ScrollView
        ref={scroller}
        horizontal
        snapToInterval={pitch}
        decelerationRate="fast"
        contentOffset={{ x: start * pitch, y: 0 }}
        onScroll={onScroll}
        scrollEventThrottle={16}
        scrollsToTop={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: (W - size) / 2, gap: APART }}>
        {brands.map((brand, i) => (
          <Card key={i} brand={brand} i={i} at={at} size={size} onShop={() => onShop(brand)} />
        ))}
      </Animated.ScrollView>
      <Dots count={brands.length} at={at} taper style={styles.dots} />
    </View>
  );
}

function Card({ brand, i, at, size, onShop }: { brand: Brand; i: number; at: SharedValue<number>; size: number; onShop: () => void }) {
  const scale = useAnimatedStyle(() => ({ transform: [{ scale: 1 - SHRINK * Math.min(1, Math.abs(at.get() - i)) }] }));
  // The picture alone fades: glass switches off inside anything see-through.
  const fade = useAnimatedStyle(() => ({ opacity: 1 - FADE * Math.min(1, Math.abs(at.get() - i)) }));
  const label = (
    <T size={15.4} weight="medium" color="#FFFFFF">
      Shop now
    </T>
  );
  return (
    <Animated.View style={[{ width: size, height: size }, scale]}>
      <Animated.View style={[styles.picture, fade]}>
        <Image source={brand.picture} style={StyleSheet.absoluteFill} contentFit="cover" />
        <View style={styles.shade} />
      </Animated.View>
      <View pointerEvents="none" style={styles.name}>
        <Text style={[styles.mark, brand.mark]} numberOfLines={1}>
          {brand.name}
        </Text>
      </View>
      <Pressable onPress={onShop} style={styles.shop} accessibilityRole="button" accessibilityLabel={`Shop ${brand.name}`}>
        {HAS_GLASS ? (
          <GlassView glassEffectStyle="clear" colorScheme="dark" isInteractive style={styles.pill}>
            {label}
          </GlassView>
        ) : (
          <View style={[styles.pill, styles.flat]}>{label}</View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dots: { marginTop: 18 },
  picture: { ...StyleSheet.absoluteFill, borderRadius: 18, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: co.hold },
  shade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(12,10,8,0.24)' },
  name: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  mark: { color: '#FFFFFF' },
  shop: { position: 'absolute', alignSelf: 'center', bottom: 29 },
  pill: { width: 117, height: 47, borderRadius: 23.5, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  flat: { backgroundColor: 'rgba(60,50,45,0.55)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
});
