import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon, type IconProps } from '@/components/icon';
import { Glass } from './glass';
import { cr, metrics } from './theme';

const TABS: (Pick<IconProps, 'sf' | 'ion'> & { label: string })[] = [
  { label: 'Meal Plan', sf: 'calendar', ion: 'calendar' },
  { label: 'Recipes', sf: 'doc.text.image', ion: 'reader-outline' },
  { label: 'Groceries', sf: 'basket', ion: 'basket-outline' },
  { label: 'Discover', sf: 'binoculars', ion: 'search-outline' },
  { label: 'Settings', sf: 'ellipsis.circle', ion: 'ellipsis-horizontal-circle-outline' },
];
const PAD = 4;
const PILL = 81;

/** The floating glass tab bar. Only Recipes has a page here; the others just take the highlight. */
export function TabBar({ width, ink }: { width: number; ink: string }) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState(1);
  const bar = width - metrics.tabInset * 2;
  // Five slots whose outer pair lie half a pill in from the ends.
  const slot = (bar - PAD * 2 - PILL) / (TABS.length - 1);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: withSpring(tab * slot, { duration: 420, dampingRatio: 0.82 }) }] }));
  return (
    <View style={[styles.wrap, { width: bar, bottom: Math.max(insets.bottom - 13, 12) }]}>
      <Glass interactive style={styles.bar}>
        <Animated.View style={[styles.pill, pill]} />
        {TABS.map((t, i) => {
          const on = i === tab;
          return (
            <Pressable
              key={t.label}
              style={[styles.tab, { left: PAD + slot * i }]}
              accessibilityRole="tab"
              accessibilityLabel={t.label}
              accessibilityState={{ selected: on }}
              onPress={() => setTab(i)}>
              <Icon sf={t.sf} ion={t.ion} size={27} color={on ? ink : cr.text} weight="medium" />
              <Text style={[styles.label, on && { color: ink }]} numberOfLines={1}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </Glass>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: metrics.tabInset },
  bar: { height: metrics.tabBar, borderRadius: metrics.tabBar / 2 },
  pill: {
    position: 'absolute',
    left: PAD,
    top: PAD,
    width: PILL,
    height: metrics.tabBar - PAD * 2,
    borderRadius: (metrics.tabBar - PAD * 2) / 2,
    backgroundColor: 'rgba(0,0,0,0.62)',
  },
  tab: { position: 'absolute', top: 0, bottom: 0, width: PILL, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { color: cr.text, fontSize: 10.5, fontWeight: '600' },
});
