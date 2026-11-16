import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/icon';
import { HOME_BLUE } from './constants';

type Props = { size: number; onPress: () => void };

/** Fallback where there's no liquid glass (Android, web, iOS < 26): a solid blue disc. */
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
