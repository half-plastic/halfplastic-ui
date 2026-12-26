import { memo } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';
import Animated, { Easing, LayoutAnimationConfig, withTiming } from 'react-native-reanimated';

const SPEED = { duration: 340, easing: Easing.bezier(0.3, 0.1, 0.2, 1) };
/** The old digit is out of sight well before the new one has settled. */
const GONE = { duration: 150, easing: Easing.out(Easing.quad) };

/** The new digit comes in from above or below while the old one leaves the other way. */
const moves = (step: number, up: boolean) => {
  const from = up ? step : -step;
  const entering = () => {
    'worklet';
    return {
      initialValues: { opacity: 0, transform: [{ translateY: from }] },
      animations: { opacity: withTiming(1, SPEED), transform: [{ translateY: withTiming(0, SPEED) }] },
    };
  };
  const exiting = () => {
    'worklet';
    return {
      initialValues: { opacity: 1, transform: [{ translateY: 0 }] },
      animations: { opacity: withTiming(0, GONE), transform: [{ translateY: withTiming(-from, SPEED) }] },
    };
  };
  return { entering, exiting };
};

type Props = {
  value: number;
  /** Which way it last went. */
  up: boolean;
  size: number;
  /** One digit's width as a part of the type size. */
  digit?: number;
  style: StyleProp<TextStyle>;
};

/** A percentage whose digits roll over when it changes, each on its own. */
export const Roll = memo(function Roll({ value, up, size, digit = 0.65, style }: Props) {
  const line = Math.round(size * 1.24);
  const text = String(value);
  const { entering, exiting } = moves(line * 0.42, up);
  const font = [style, { fontSize: size, lineHeight: line, fontVariant: ['tabular-nums' as const] }];
  return (
    <View style={[styles.row, { height: line }]} pointerEvents="none">
      <LayoutAnimationConfig skipEntering skipExiting>
        {text.split('').map((d, i) => (
          <View key={text.length - i} style={{ width: size * digit, height: line }}>
            <Animated.Text key={d} entering={entering} exiting={exiting} style={[font, styles.digit]}>
              {d}
            </Animated.Text>
          </View>
        ))}
      </LayoutAnimationConfig>
      <Text style={font}>%</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  digit: { position: 'absolute', left: -4, right: -4, textAlign: 'center' },
});
