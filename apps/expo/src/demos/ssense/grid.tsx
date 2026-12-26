import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import type { Product } from './data';
import { font, metrics, ss } from './theme';

/** Three to a row. Every picture stands on the same line, whatever its height. */
export const Grid = memo(function Grid({ products, width }: { products: Product[]; width: number }) {
  // Rounded down: a hair too wide and the third one wraps.
  const column = Math.floor((width - metrics.side * 2 - metrics.gap * 2) / 3);
  return (
    <View style={styles.grid}>
      {products.map((p) => (
        <Pressable key={p.id} style={{ width: column }} accessibilityRole="button" accessibilityLabel={`${p.brand} ${p.name}, $${p.price}`}>
          <Image
            source={p.image}
            style={{ width: column, height: column * metrics.photoRatio }}
            contentFit="contain"
            contentPosition="bottom"
            transition={0}
          />
          <View style={styles.caption}>
            <Text style={styles.brand} numberOfLines={1}>
              {p.brandName}
            </Text>
            <Text style={styles.price}>
              ${p.price}
              {p.was ? '  ' : ''}
              {p.was ? <Text style={styles.was}>${p.was}</Text> : null}
            </Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: metrics.side, columnGap: metrics.gap },
  caption: { height: metrics.caption, paddingTop: 5 },
  brand: { fontFamily: font.regular, fontSize: 10.5, lineHeight: 12.5, color: ss.inkSoft },
  price: { fontFamily: font.medium, fontSize: 10.5, lineHeight: 12.5, color: ss.ink },
  was: { fontFamily: font.regular, color: ss.was, textDecorationLine: 'line-through' },
});
