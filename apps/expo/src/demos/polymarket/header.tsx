import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';

import { Light } from './light';
import { colors, HEADER, type } from './theme';

const TABS = ['Game', 'Chat'] as const;
/** Widths of the two halves; the thumb goes from one to the other. */
const WIDE = [64.4, 57.6];

function Tab({ index, page, on, onPress }: { index: 0 | 1; page: SharedValue<number>; on: boolean; onPress: () => void }) {
  const text = useAnimatedStyle(() => ({
    color: interpolateColor(index === 0 ? 1 - page.get() : page.get(), [0, 1], [colors.soft, colors.ink]),
  }));
  return (
    <Pressable
      onPress={onPress}
      hitSlop={{ top: 8, bottom: 8 }}
      accessibilityRole="tab"
      accessibilityState={{ selected: on }}
      accessibilityLabel={TABS[index]}
      style={[styles.tab, { width: WIDE[index] }]}>
      <Animated.Text style={[styles.tabText, text]}>{TABS[index]}</Animated.Text>
    </Pressable>
  );
}

type Props = { top: number; width: number; page: SharedValue<number>; current: 0 | 1; onPick: (page: 0 | 1) => void; onBack: () => void };

/** Back, Game / Chat, rules and more. The thumb is wherever the pages are. */
export const Header = memo(function Header({ top, width, page, current, onPick, onBack }: Props) {
  const thumb = useAnimatedStyle(() => ({
    width: interpolate(page.get(), [0, 1], WIDE),
    transform: [{ translateX: page.get() * WIDE[0] }],
  }));
  return (
    <View style={{ height: top + HEADER }}>
      <Light width={width} height={top + HEADER} page={page} />
      <View style={[styles.bar, { top }]}>
        <Pressable onPress={onBack} hitSlop={10} accessibilityRole="button" accessibilityLabel="Back" style={[styles.button, { left: 10 }]}>
          <Icon sf="chevron.left" ion="chevron-back" size={18} color={colors.ink} />
        </Pressable>
        <View style={styles.tabs}>
          <View style={[StyleSheet.absoluteFill, styles.capsule]} />
          <Animated.View style={[styles.thumb, thumb]} />
          <View style={styles.row} accessibilityRole="tablist">
            <Tab index={0} page={page} on={current === 0} onPress={() => onPick(0)} />
            <Tab index={1} page={page} on={current === 1} onPress={() => onPick(1)} />
          </View>
        </View>
        <Pressable hitSlop={6} accessibilityRole="button" accessibilityLabel="Rules" style={[styles.button, { right: 51.5 }]}>
          <Icon sf="book" ion="book-outline" size={19} color={colors.ink} weight="medium" />
        </Pressable>
        <Pressable hitSlop={6} accessibilityRole="button" accessibilityLabel="More" style={[styles.button, { right: 10.5 }]}>
          <Icon sf="ellipsis" ion="ellipsis-horizontal" size={17} color={colors.ink} />
        </Pressable>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, height: 60, alignItems: 'center', justifyContent: 'center' },
  button: { position: 'absolute', top: 10, width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  tabs: { height: 37, padding: 3 },
  // Next to nothing: a breath of white with a brighter rim along the top and bottom.
  capsule: { borderRadius: 18.5, backgroundColor: 'rgba(255,255,255,0.22)', boxShadow: 'inset 0px 1.5px 2px rgba(255,255,255,0.75), inset 0px -1.5px 2px rgba(255,255,255,0.75)' },
  thumb: { position: 'absolute', left: 3, top: 3, height: 31, borderRadius: 15.5, backgroundColor: 'rgba(120,80,85,0.13)' },
  row: { flexDirection: 'row' },
  tab: { height: 31, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontFamily: type.medium, fontSize: 14.4, lineHeight: 19 },
});
