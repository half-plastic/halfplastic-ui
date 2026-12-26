import { memo, useRef } from 'react';
import { StyleSheet, Text, View, type ViewInstance } from 'react-native';

import { Pressable } from '@/components/pressable';
import { packSize, Packshot, WELL } from './art';
import { Dots, Eta, offPercent, Price, Stars, VegMark } from './bits';
import { AddButton } from './cart';
import type { Product } from './data';
import { bk } from './theme';

export type Rect = { x: number; y: number; width: number; height: number };

/** Finds where the tile for a product is now, so a card can fly home into it. */
export type MeasureTile = (id: string) => Promise<Rect | null>;

/** Opens a card on `list[index]`, zooming out of `from`; the other products are a swipe away. */
export type OpenProduct = (list: Product[], index: number, from: Rect, measureTile: MeasureTile) => void;

/** Keeps hold of a group's tiles, to measure them later. */
export function useTiles() {
  const views = useRef(new Map<string, ViewInstance>());
  const register = (id: string, view: ViewInstance | null) => {
    if (view) views.current.set(id, view);
    else views.current.delete(id);
  };
  const measure: MeasureTile = (id) =>
    new Promise((resolve) => {
      const v = views.current.get(id);
      if (!v) return resolve(null);
      v.measureInWindow((x, y, w, h) => resolve(w > 0 ? { x, y, width: w, height: h } : null));
    });
  return { register, measure };
}

type Props = {
  product: Product;
  width: number;
  onOpen: (product: Product, from: Rect) => void;
  /** Lets the pager find this tile again to fly the card back into it. */
  register?: (id: string, view: ViewInstance | null) => void;
};

/**
 * A listing tile: image well with the weight and ADD along its bottom, then
 * price, discount, name, rating and ETA underneath.
 */
export const ProductTile = memo(function ProductTile({ product, width, onOpen, register }: Props) {
  const boxRef = useRef<ViewInstance>(null);
  const unit = product.units[product.defaultUnit];
  const off = offPercent(unit.price, unit.mrp);
  const imageH = Math.round(width * WELL);

  const open = () => {
    boxRef.current?.measureInWindow((x, y, w, h) => onOpen(product, { x, y, width: w, height: h }));
  };

  return (
    <Pressable onPress={open} style={{ width }} accessibilityRole="button" accessibilityLabel={product.name}>
      <View
        ref={(v) => {
          boxRef.current = v;
          register?.(product.id, v);
        }}
        style={styles.box}>
        <View style={[styles.image, { height: imageH }]}>
          <Packshot product={product} size={packSize(imageH)} />
          {product.ad && (
            <View style={styles.ad}>
              <Text style={styles.adText}>Ad</Text>
            </View>
          )}
          {product.slides.length > 1 && (
            <View style={styles.dots}>
              <Dots count={product.slides.length} active={0} />
            </View>
          )}
          <View style={styles.veg}>
            <VegMark />
          </View>
        </View>
        <View style={styles.foot}>
          <Text style={styles.weight}>{unit.weight}</Text>
        </View>
        <View style={styles.add}>
          <AddButton id={product.id} options={product.units.length} width={Math.min(60, width * 0.45)} />
        </View>
      </View>
      <Text style={styles.perUnit}>{unit.perUnit}</Text>
      <Price price={unit.price} mrp={unit.mrp} />
      {off > 0 && <Text style={styles.off}>{off}% OFF on MRP</Text>}
      <Text style={styles.name} numberOfLines={3}>
        {product.name}
      </Text>
      <View style={styles.ratingRow}>
        <Stars rating={product.rating} />
        <Text style={styles.ratings}>{product.ratings}</Text>
      </View>
      <Eta />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  box: {
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: bk.productBorder,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    marginBottom: 8,
  },
  image: {
    backgroundColor: bk.productBox,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: bk.productBorder,
  },
  ad: {
    position: 'absolute',
    left: 6,
    bottom: 18,
    backgroundColor: '#8E8E93',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1.5,
  },
  adText: { color: '#FFFFFF', fontSize: 8.5, fontWeight: '700' },
  dots: { position: 'absolute', left: 7, bottom: 7 },
  veg: { position: 'absolute', right: 7, bottom: 6 },
  foot: { height: 34, justifyContent: 'center', paddingHorizontal: 8 },
  weight: { color: bk.text, fontSize: 12.5, fontWeight: '600' },
  add: { position: 'absolute', right: 4, bottom: 4 },
  perUnit: { color: bk.textSecondary, fontSize: 11, marginBottom: 1 },
  off: { color: bk.blue, fontSize: 11.5, fontWeight: '700', marginTop: 1 },
  name: { color: bk.text, fontSize: 13.5, fontWeight: '600', lineHeight: 17, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3, marginBottom: 3 },
  ratings: { color: bk.textMuted, fontSize: 9.5, marginLeft: 3 },
});
