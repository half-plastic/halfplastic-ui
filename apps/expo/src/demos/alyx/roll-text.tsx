import { Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutDown } from 'react-native-reanimated';

import type { RollTextProps } from './roll-text.types';

const WEIGHT = { medium: '500', semibold: '600', bold: '700' } as const;
const PLACE = { leading: 'flex-start', center: 'center', trailing: 'flex-end' } as const;

/** Without SwiftUI: the old text drops out as the new one comes in. */
export function RollText({ children, width, height, size, color, weight = 'semibold', align = 'center', hidden = false, style }: RollTextProps) {
  return (
    <View style={[{ width, height, alignItems: PLACE[align], justifyContent: 'center', opacity: hidden ? 0 : 1 }, style]}>
      <Animated.View key={children} entering={FadeInUp.duration(200)} exiting={FadeOutDown.duration(140)} style={{ position: 'absolute' }}>
        <Text numberOfLines={1} style={{ fontSize: size, fontWeight: WEIGHT[weight], color }}>
          {children}
        </Text>
      </Animated.View>
    </View>
  );
}
