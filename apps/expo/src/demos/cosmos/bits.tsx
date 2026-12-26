import { StyleSheet, Text, View, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { co, font } from './theme';

type TProps = TextProps & { size?: number; weight?: keyof typeof font; color?: string };

export function T({ size = 13.2, weight = 'regular', color = co.text, style, ...rest }: TProps) {
  return <Text {...rest} style={[{ fontFamily: font[weight], fontSize: size, color }, style]} />;
}

/** What it costs, and what it did before the sale. */
export function Price({ now, was, size, gap = 5 }: { now: string; was?: string; size?: number; gap?: number }) {
  return (
    <View style={[styles.price, { gap }]}>
      <T size={size} color={co.soft}>
        {now}
      </T>
      {was && (
        <T size={size} color={co.faint} style={styles.was}>
          {was}
        </T>
      )}
    </View>
  );
}

/** Marks a tile with more than one picture. */
export function Several() {
  return (
    <View pointerEvents="none" style={styles.several}>
      <Icon sf="square.fill.on.square.fill" ion="copy" size={17} color="#FFFFFF" weight="medium" />
    </View>
  );
}

type DotsProps = {
  count: number;
  at: SharedValue<number>;
  /** Dots further from where you are get smaller. */
  taper?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** One dot per page; the one you are on is stretched, and shares its length with the next as you swipe. */
export function Dots({ count, at, taper = false, style }: DotsProps) {
  return (
    <View pointerEvents="none" style={[styles.dots, style]}>
      {Array.from({ length: count }, (_, i) => (
        <Dot key={i} i={i} at={at} far={taper ? 4.6 : 6} />
      ))}
    </View>
  );
}

function Dot({ i, at, far }: { i: number; at: SharedValue<number>; far: number }) {
  const style = useAnimatedStyle(() => {
    const d = Math.abs(at.get() - i);
    return {
      width: interpolate(d, [0, 1, 2], [24, 6, far], 'clamp'),
      height: interpolate(d, [1, 2], [6, far], 'clamp'),
      backgroundColor: interpolateColor(Math.min(1, d), [0, 1], [co.dotOn, co.dot]),
    };
  });
  return <Animated.View style={[styles.dot, style]} />;
}

const styles = StyleSheet.create({
  price: { flexDirection: 'row' },
  was: { textDecorationLine: 'line-through' },
  several: { position: 'absolute', right: 10, top: 10 },
  dots: { height: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6.3 },
  dot: { borderRadius: 3 },
});
