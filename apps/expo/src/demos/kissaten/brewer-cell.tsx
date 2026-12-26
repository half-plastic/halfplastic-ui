import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import type { Brewer } from './data';
import { ki, metrics } from './theme';

type Props = {
  brewer: Brewer;
  /** Add the number of recipes under the name, as on the profile. */
  counted?: boolean;
  /** How long until the picture comes up, in milliseconds. Straight away if left out. */
  after?: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

/** One brewer in the two-column grid: half the width, with hairlines on its right and lower edge. */
export function BrewerCell({ brewer, counted, after, onPress, style }: Props) {
  const up = useSharedValue(after === undefined ? 1 : 0);
  useEffect(() => {
    if (after !== undefined) up.set(withDelay(after, withTiming(1, { duration: 230, easing: Easing.out(Easing.quad) })));
  }, [after, up]);
  const fade = useAnimatedStyle(() => ({ opacity: up.get() }));

  return (
    <Pressable
      onPress={onPress}
      // Long enough that a cell doesn't darken when a scroll starts on it.
      unstable_pressDelay={90}
      accessibilityRole="button"
      accessibilityLabel={counted ? `${brewer.name}, ${brewer.recipes} recipes` : `Add ${brewer.name}`}
      style={({ pressed }) => [styles.cell, counted ? styles.counted : styles.plain, pressed && styles.pressed, style]}>
      <Animated.View style={fade}>
        <Image source={brewer.picture} style={styles.picture} contentFit="contain" transition={0} />
      </Animated.View>
      <Text style={styles.name} numberOfLines={1}>
        {brewer.name}
      </Text>
      {counted ? <Text style={styles.recipes}>{brewer.recipes} recipes</Text> : null}
    </Pressable>
  );
}

/** The cell that adds another. */
export function AddCell({ onPress, children }: { onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Add brewer"
      style={({ pressed }) => [styles.cell, styles.add, pressed && styles.pressed]}>
      <View pointerEvents="none">{children}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cell: {
    width: '50%',
    height: metrics.cell,
    alignItems: 'center',
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: ki.hair,
  },
  plain: { paddingTop: 29.7 },
  counted: { paddingTop: 20 },
  add: { justifyContent: 'center' },
  pressed: { backgroundColor: 'rgba(0,0,0,0.025)' },
  picture: { width: metrics.picture, height: metrics.picture },
  name: { marginTop: 10, color: ki.ink, fontSize: 16, lineHeight: 19 },
  recipes: { marginTop: 6, color: ki.faint, fontSize: 14, lineHeight: 17 },
});
