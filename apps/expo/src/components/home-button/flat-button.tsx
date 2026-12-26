import { Alert, StyleSheet } from 'react-native';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { HOME_BLUE } from './constants';
import type { HomeButtonProps } from './types';

/** Fallback where there's no liquid glass (Android, web, iOS < 26): a solid blue disc. Holding it lists the options in a dialog. */
export function FlatHomeButton({ size, onPress, options }: HomeButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={() =>
        Alert.alert(
          'halfplastic ui',
          undefined,
          options.map(({ label, onPress: run }) => ({ text: label, onPress: run })),
          { cancelable: true },
        )
      }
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
      <Icon sf="house.fill" ion="home" size={size * 0.42} color="#FFFFFF" weight="semibold" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HOME_BLUE,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.55)',
    elevation: 8,
  },
});
