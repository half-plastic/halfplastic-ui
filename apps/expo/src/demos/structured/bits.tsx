import { StyleSheet, Text, View, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import Animated, { cubicBezier } from 'react-native-reanimated';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { glyphs, type GlyphName } from './data';
import { st } from './theme';

const WEIGHT = { regular: '400', medium: '500', semibold: '600', bold: '700' } as const;

type TProps = TextProps & { size: number; weight?: keyof typeof WEIGHT; color?: string; line?: number };

/** San Francisco, not growing with the system's text size: the layout is measured to the point. */
export function T({ size, weight = 'regular', color = st.text, line, style, ...rest }: TProps) {
  return <Text allowFontScaling={false} {...rest} style={[{ fontSize: size, fontWeight: WEIGHT[weight], color, lineHeight: line }, style]} />;
}

export function GlyphIcon({ name, ...rest }: { name: GlyphName } & Omit<IconProps, 'sf' | 'ion'>) {
  return <Icon {...glyphs[name]} {...rest} />;
}

export const EASE = cubicBezier(0.3, 0, 0.2, 1);

/** The ring at the end of a row. Ticked, it fills and shows a check. */
export function Tick({ color, on, label, onPress, style }: { color: string; on: boolean; label: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable onPress={onPress} hitSlop={14} style={style} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={label}>
      <View style={[styles.ring, { borderColor: color }]}>
        <Animated.View
          style={[
            styles.fill,
            { backgroundColor: color, opacity: on ? 1 : 0, transform: [{ scale: on ? 1 : 0.3 }] },
            { transitionProperty: ['opacity', 'transform'], transitionDuration: 220, transitionTimingFunction: EASE },
          ]}>
          <Icon sf="checkmark" ion="checkmark" size={11} color="#FFFFFF" weight="heavy" />
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ring: { width: 22, height: 22, borderRadius: 11, borderWidth: 2.2, alignItems: 'center', justifyContent: 'center' },
  fill: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
