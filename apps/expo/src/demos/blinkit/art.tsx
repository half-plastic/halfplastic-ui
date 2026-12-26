import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Category, Product } from './data';

/** A tile's picture well is this tall for its width... */
export const WELL = 0.98;
/** ...and the pack's square canvas fills this much of that height. */
const FILL = 0.86;

/** Side of the pack's canvas in a well this tall. */
export const packSize = (wellHeight: number) => wellHeight * FILL;

/**
 * Where the pack sits on a hero this wide: a tile's framing scaled up, so the
 * picture doesn't shift while the card zooms out of the tile.
 */
function heroFrame(width: number) {
  const size = packSize(width * WELL);
  return { position: 'absolute', width: size, height: size, left: (width - size) / 2, top: (width * WELL - size) / 2 } as const;
}

/** The front of the pack. Every file is a square canvas with the same margins, so packs keep a common scale. */
export const Packshot = memo(function Packshot({ product, size }: { product: Product; size: number }) {
  return (
    <Image
      source={product.slides[0].source}
      style={{ width: size, height: size }}
      contentFit="contain"
      recyclingKey={product.id}
      transition={0}
    />
  );
});

/** The front of the pack as the hero frames it. */
export function HeroPack({ product, width, onDisplay }: { product: Product; width: number; onDisplay?: () => void }) {
  return (
    <Image
      source={product.slides[0].source}
      style={heroFrame(width)}
      contentFit="contain"
      recyclingKey={product.id}
      transition={0}
      onDisplay={onDisplay}
    />
  );
}

function isDark(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const l = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return l < 140;
}

/** Whether what's drawn over a slide (the paging dots) should be light. */
export function slideIsDark(product: Product, index: number) {
  const slide = product.slides[index];
  return slide.photo ? !!slide.dark : isDark(product.hero[1]);
}

/** One slide of the product page's image carousel; the product's backdrop shows behind a cut-out pack. */
export const HeroSlide = memo(function HeroSlide({
  product,
  index,
  width,
  height,
}: {
  product: Product;
  index: number;
  width: number;
  height: number;
}) {
  const slide = product.slides[index];
  return (
    <View style={[styles.slide, { width, height }]}>
      <Image
        source={slide.source}
        style={slide.photo ? StyleSheet.absoluteFill : heroFrame(width)}
        contentFit={slide.photo ? 'cover' : 'contain'}
        recyclingKey={`${product.id}-${index}`}
        transition={0}
      />
    </View>
  );
});

/** What's on a categories tile. */
export const TileArt = memo(function TileArt({ category, size }: { category: Category; size: number }) {
  return <Image source={category.image} style={{ width: size, height: size }} contentFit="contain" transition={0} />;
});

const styles = StyleSheet.create({
  slide: { overflow: 'hidden' },
});
