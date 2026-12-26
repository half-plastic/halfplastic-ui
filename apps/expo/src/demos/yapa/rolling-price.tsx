import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutUp, LinearTransition } from 'react-native-reanimated';

import type { RollingPriceProps } from './rolling-price.types';
import { colors } from './theme';

/** Without SwiftUI: the old figures leave upwards as the new ones come in from below. */
export function RollingPrice({ price, change, up, width }: RollingPriceProps) {
  return (
    <View style={[styles.row, { width }]}>
      <Animated.Text key={price} entering={FadeInDown.duration(260)} exiting={FadeOutUp.duration(180)} style={styles.price}>
        {price}
      </Animated.Text>
      <Animated.View layout={LinearTransition.duration(260)} style={[styles.badge, { backgroundColor: up ? '#33CC5A42' : '#DC1F5240' }]}>
        <Text style={[styles.change, { color: up ? colors.up : colors.down }]}>{change}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { height: 30, flexDirection: 'row', alignItems: 'center', gap: 9.5 },
  price: { fontSize: 20, fontWeight: '700', color: colors.ink },
  badge: { borderRadius: 11, paddingHorizontal: 8, paddingVertical: 3 },
  change: { fontSize: 13, fontWeight: '600' },
});
