import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Drawer, Glass } from './bits';
import { ar, BAR, type Layout } from './theme';

type Props = {
  layout: Layout;
  p: SharedValue<number>;
  /** Dips each time something lands in the archive. */
  drop: SharedValue<number>;
  onFeed: () => void;
};

/** The glass bar. It sinks out of the way while a page is open. */
export function TabBar({ layout, p, drop, onFeed }: Props) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(p.get(), [0, 0.7], [0, BAR.height + layout.bottom + 50], 'clamp') }],
  }));
  const drawer = useAnimatedStyle(() => ({ transform: [{ translateY: drop.get() }] }));
  return (
    <Animated.View style={[styles.wrap, { bottom: layout.bottom + 4.5 }, style]} pointerEvents="box-none">
      <Glass style={styles.bar}>
        <View style={styles.selected} />
        <Pressable style={styles.tab} onPress={onFeed} accessibilityRole="tab" accessibilityLabel="Feed" accessibilityState={{ selected: true }}>
          <View style={styles.circles}>
            {[styles.first, styles.second, styles.third].map((at, i) => (
              <View key={i} style={at}>
                <Icon sf="circle" ion="ellipse-outline" size={15} color={ar.text} weight="regular" />
              </View>
            ))}
          </View>
        </Pressable>
        <Pressable style={styles.tab} accessibilityRole="button" accessibilityLabel="Add an object">
          <Icon sf="plus" ion="add" size={25} color={ar.text} weight="thin" />
        </Pressable>
        <Pressable style={styles.tab} accessibilityRole="tab" accessibilityLabel="Your archive">
          <Animated.View style={drawer}>
            <Drawer size={26} color={ar.text} />
          </Animated.View>
        </Pressable>
      </Glass>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: { width: BAR.width, height: BAR.height, flexDirection: 'row' },
  selected: { position: 'absolute', left: 4, top: 8.5, width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(60,50,44,0.055)' },
  tab: { width: BAR.width / 3, height: BAR.height, alignItems: 'center', justifyContent: 'center' },
  circles: { width: 30, height: 27.5 },
  first: { position: 'absolute', top: 0, left: 7.5 },
  second: { position: 'absolute', top: 12.5, left: 0 },
  third: { position: 'absolute', top: 12.5, left: 15 },
});
