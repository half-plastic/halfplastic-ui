import { Pressable, StyleSheet, View } from 'react-native';

import { HOME_BLUE, HOME_ICON_RATIO } from './constants';
import { GlassRim } from './glass-rim';
import { HomeIcon } from './home-icon';

type Props = { size: number; onPress: () => void };

/** Fallback where there's no liquid glass (Android, web, iOS < 26): a solid Chelsea-blue disc with the same lit rim. */
export function FlatHomeButton({ size, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Back to all animations"
      style={({ pressed }) => [
        styles.button,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          transform: [{ scale: pressed ? 0.92 : 1 }],
        },
      ]}>
      <HomeIcon size={size * HOME_ICON_RATIO} />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <GlassRim size={size} strength={1} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HOME_BLUE,
    elevation: 8,
  },
});
