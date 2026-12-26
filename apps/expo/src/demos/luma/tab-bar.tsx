import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon, type IconProps } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { Glass } from './bits';
import { lm, metrics } from './theme';

const TABS: (Pick<IconProps, 'sf' | 'ion'> & { label: string })[] = [
  { label: 'Home', sf: 'house.fill', ion: 'home' },
  { label: 'Discover', sf: 'safari.fill', ion: 'compass' },
  { label: 'Chat', sf: 'bubble.fill', ion: 'chatbubble' },
];
const TAB_W = 88;
const PAD = 4;

/**
 * The floating tab bar. It stays put over the list and over an open event
 * alike, which is why it lives above both rather than in either. Only Home
 * has a screen behind it here; the other two just take the highlight.
 */
export function TabBar() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState(0);
  const pill = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(tab * TAB_W, { duration: 420, dampingRatio: 0.82 }) }],
  }));
  return (
    <View style={[styles.wrap, { bottom: Math.max(insets.bottom - 10, 12) }]} pointerEvents="box-none">
      <Glass interactive style={styles.bar}>
        <Animated.View style={[styles.pill, pill]} />
        {TABS.map((t, i) => {
          const on = i === tab;
          return (
            <Pressable
              key={t.label}
              style={styles.tab}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => {
                if (on) return;
                Haptics.selectionAsync();
                setTab(i);
              }}>
              <Icon sf={t.sf} ion={t.ion} size={23} color={on ? lm.text : 'rgba(255,255,255,0.5)'} />
              <Text style={[styles.label, on && styles.labelOn]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </Glass>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: {
    height: metrics.tabBar,
    width: TAB_W * TABS.length + PAD * 2,
    borderRadius: metrics.tabBar / 2,
    flexDirection: 'row',
    padding: PAD,
  },
  pill: {
    position: 'absolute',
    left: PAD,
    top: PAD,
    width: TAB_W,
    height: metrics.tabBar - PAD * 2,
    borderRadius: (metrics.tabBar - PAD * 2) / 2,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(255,255,255,0.13)',
  },
  tab: { width: TAB_W, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { color: 'rgba(255,255,255,0.5)', fontSize: 10.5, fontWeight: '600' },
  labelOn: { color: lm.text },
});
