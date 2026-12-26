import { Image } from 'expo-image';
import { StyleSheet, Text, View, type ColorValue, type StyleProp, type TextProps, type ViewStyle } from 'react-native';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import type { Product } from './data';
import { useStage } from './stage';
import { metrics, money, sh } from './theme';

const FACES = { regular: 'Shop-400', medium: 'Shop-500', semibold: 'Shop-600' } as const;

/** Width of a ★ in the system's face, in ems. */
const STAR = 1;

type TProps = TextProps & { size: number; weight?: keyof typeof FACES; color?: ColorValue; line?: number; center?: boolean };

/** Text in the shop's face. It keeps its size, as the layout is measured for it. */
export function T({ size, weight = 'regular', color = sh.text, line, center, style, ...rest }: TProps) {
  return (
    <Text
      allowFontScaling={false}
      {...rest}
      style={[
        { fontFamily: FACES[weight], fontSize: size, color, lineHeight: line, letterSpacing: size * -0.004, textAlign: center ? 'center' : undefined },
        style,
      ]}
    />
  );
}

/** Five of the system's own ★. As text, since dozens of symbol views at once hold up the cart. */
export function Stars({ size, pitch }: { size: number; pitch: number }) {
  return (
    <Text allowFontScaling={false} style={{ fontSize: size, lineHeight: size * 1.1, letterSpacing: pitch - size * STAR, color: sh.star }}>
      ★★★★★
    </Text>
  );
}

/** "4.9 ★ (18.4K)" */
export function Rating({ score, count, size, color = sh.text }: { score: string; count: string; size: number; color?: ColorValue }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${score} stars, ${count} ratings`}>
      <T size={size} weight="semibold" color={color}>
        {score}
      </T>
      <View style={{ marginHorizontal: size * 0.18 }}>
        <Icon sf="star.fill" ion="star" size={size * 0.95} color={color} />
      </View>
      <T size={size} weight="semibold" color={color}>
        ({count})
      </T>
    </View>
  );
}

/** The grey heart in a tile's corner. */
export function Heart({ product }: { product: Product }) {
  const { saved, toggleSaved } = useStage();
  const on = saved.has(product.id);
  return (
    <Pressable
      onPress={() => toggleSaved(product.id)}
      hitSlop={6}
      style={styles.heart}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      accessibilityLabel={on ? `Remove ${product.title} from saved` : `Save ${product.title}`}>
      <HeartIcon on={on} />
    </Pressable>
  );
}

export function HeartIcon({ on }: { on: boolean }) {
  return <Icon sf={on ? 'heart.fill' : 'heart'} ion={on ? 'heart' : 'heart-outline'} size={17.5} color="#FFFFFF" weight="medium" />;
}

/** The product on light grey, with nothing round it. */
export function Shot({ product, size, style, onDisplay }: { product: Product; size: number; style?: StyleProp<ViewStyle>; onDisplay?: () => void }) {
  const side = size * product.fill;
  return (
    <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Image source={product.picture} style={{ width: side, height: side }} contentFit="contain" onDisplay={onDisplay} />
    </View>
  );
}

/** A tile as it looks, without its behaviour: the feed shows it, and so does a page on its way out and home. */
export function TileFace({ product, size, tag = true, onDisplay }: { product: Product; size: number; tag?: boolean; onDisplay?: () => void }) {
  return (
    <View style={[styles.tile, { width: size, height: size }]}>
      <Shot product={product} size={size} onDisplay={onDisplay} />
      {tag && (
        <View style={styles.pill}>
          <T size={10.8} weight="semibold" color="#FFFFFF">
            {money(product.price)}
          </T>
        </View>
      )}
    </View>
  );
}

export function RoundIcon({ sf, ion, size, label, onPress }: Pick<IconProps, 'sf' | 'ion'> & { size: number; label: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.round, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={label}>
      <Icon sf={sf} ion={ion} size={size} color={sh.text} weight="medium" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  tile: { backgroundColor: sh.tile, borderRadius: metrics.tileRadius, borderCurve: 'continuous', overflow: 'hidden' },
  pill: {
    position: 'absolute',
    left: 11.2,
    top: 11.3,
    height: 15.4,
    borderRadius: 7.7,
    paddingHorizontal: 6,
    justifyContent: 'center',
    backgroundColor: sh.pill,
  },
  heart: {
    position: 'absolute',
    right: 11.3,
    bottom: 11.3,
    width: 31.3,
    height: 31.3,
    borderRadius: 15.65,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: sh.heart,
  },
  round: {
    width: 43,
    height: 43,
    borderRadius: 21.5,
    borderWidth: 1,
    borderColor: '#F2F2F2',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: sh.page,
  },
  pressed: { opacity: 0.5 },
});
