import type { SFSymbol } from 'expo-symbols';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { GlassSurface } from '../glass';

type IonName = ComponentProps<typeof Icon>['ion'];

const TABS: { label: string; sf: SFSymbol; ion: IonName }[] = [
  { label: 'Explore', sf: 'safari.fill', ion: 'compass' },
  { label: 'Collection', sf: 'folder.fill', ion: 'folder' },
  { label: 'Profile', sf: 'person.crop.circle.fill', ion: 'person-circle' },
  { label: 'Search', sf: 'magnifyingglass', ion: 'search' },
];
const SELECTED = 1;

export const TAB_BAR_HEIGHT = 60;
const SIDE = 18;

/**
 * The floating glass tab bar. Only Collection is real; it stays put while the
 * screens above it change. `dim` 0 → 1 darkens it along with the page.
 */
export function TabBar({ bottom, dim }: { bottom: number; dim: SharedValue<number> }) {
  const shade = useAnimatedStyle(() => ({ opacity: dim.get() * 0.72 }));
  return (
    <View style={[styles.bar, { bottom }]} pointerEvents="box-none">
      <GlassSurface style={styles.glass}>
        <View style={styles.row}>
          {TABS.map((tab, i) => (
            <Pressable
              key={tab.label}
              style={[styles.tab, i === SELECTED && styles.selected]}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: i === SELECTED }}>
              <Icon sf={tab.sf} ion={tab.ion} size={25} color="#FFFFFF" />
              <Text style={styles.label}>{tab.label}</Text>
            </Pressable>
          ))}
        </View>
      </GlassSurface>
      <Animated.View pointerEvents="none" style={[styles.shade, shade]} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: SIDE,
    right: SIDE,
    height: TAB_BAR_HEIGHT,
  },
  glass: {
    flex: 1,
    borderRadius: TAB_BAR_HEIGHT / 2,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
  },
  tab: {
    flex: 1,
    height: TAB_BAR_HEIGHT - 8,
    borderRadius: (TAB_BAR_HEIGHT - 8) / 2,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  selected: {
    backgroundColor: 'rgba(0,0,0,0.42)',
  },
  label: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  shade: {
    ...StyleSheet.absoluteFill,
    borderRadius: TAB_BAR_HEIGHT / 2,
    borderCurve: 'continuous',
    backgroundColor: '#000',
  },
});
