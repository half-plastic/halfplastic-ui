import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { bk } from './theme';

/** Green square-and-dot veg mark. */
export function VegMark({ size = 12 }: { size?: number }) {
  return (
    <View style={[styles.veg, { width: size, height: size, borderRadius: size * 0.22 }]}>
      <View style={{ width: size * 0.5, height: size * 0.5, borderRadius: size, backgroundColor: bk.green }} />
    </View>
  );
}

export function Stars({ rating, size = 10 }: { rating: number; size?: number }) {
  return (
    <View style={styles.row}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = rating - i;
        const name = fill >= 0.75 ? 'star.fill' : fill >= 0.25 ? 'star.leadinghalf.filled' : 'star';
        const ion = fill >= 0.75 ? 'star' : fill >= 0.25 ? 'star-half' : 'star-outline';
        return <Icon key={i} sf={name} ion={ion} size={size} color={bk.star} />;
      })}
    </View>
  );
}

export function Eta({ size = 11 }: { size?: number }) {
  return (
    <View style={styles.row}>
      <Icon sf="clock.fill" ion="time" size={size} color="#4A4A4A" />
      <Text style={[styles.eta, { fontSize: size - 0.5 }]}>8 mins</Text>
    </View>
  );
}

export function Price({ price, mrp, size = 17 }: { price: number; mrp: number; size?: number }) {
  return (
    <View style={[styles.row, { alignItems: 'baseline' }]}>
      <Text style={[styles.price, { fontSize: size }]}>₹{price}</Text>
      {mrp > price && <Text style={[styles.mrp, { fontSize: size * 0.62 }]}>₹{mrp}</Text>}
    </View>
  );
}

export function offPercent(price: number, mrp: number) {
  return Math.floor(((mrp - price) / mrp) * 100);
}

/** Carousel page dots: the current one is filled. `hero` is the bigger, outlined set, for a light or dark picture. */
export function Dots({ count, active, hero }: { count: number; active: number; hero?: 'onLight' | 'onDark' }) {
  const [base, on] =
    hero === 'onDark'
      ? [styles.dotOnDark, styles.dotOnDarkOn]
      : hero === 'onLight'
        ? [styles.dotOnLight, styles.dotOnLightOn]
        : [null, styles.dotOn];
  return (
    <View style={styles.row}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.dot, base, i === active && on]} />
      ))}
    </View>
  );
}

export function Skeleton({ w, h, r = 6, style }: { w: number | `${number}%`; h: number; r?: number; style?: object }) {
  return <View style={[{ width: w, height: h, borderRadius: r, backgroundColor: bk.skeleton }, style]} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  veg: {
    borderWidth: 1.2,
    borderColor: bk.green,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eta: { color: '#4A4A4A', fontWeight: '700', marginLeft: 3 },
  price: { color: bk.text, fontWeight: '800' },
  mrp: { color: bk.textMuted, textDecorationLine: 'line-through', marginLeft: 4 },
  dot: { width: 4.5, height: 4.5, borderRadius: 3, backgroundColor: '#C9CBD3', marginRight: 2.5 },
  dotOn: { backgroundColor: '#5C5F6B' },
  dotOnDark: { width: 6, height: 6, backgroundColor: 'transparent', borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)', marginRight: 3.5 },
  dotOnDarkOn: { backgroundColor: '#FFFFFF' },
  dotOnLight: { width: 6, height: 6, backgroundColor: 'transparent', borderWidth: 1, borderColor: 'rgba(40,40,48,0.6)', marginRight: 3.5 },
  dotOnLightOn: { backgroundColor: 'rgba(40,40,48,0.75)' },
});
