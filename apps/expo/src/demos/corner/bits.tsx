import type { ComponentProps } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';

import { co } from './theme';

type IconProps = ComponentProps<typeof Icon>;

type Props = Omit<IconProps, 'color' | 'size'> & {
  label: string;
  onPress?: () => void;
  size?: number;
  icon?: number;
  /** Black with a white icon; without it, just the icon. */
  filled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** An icon you can press, on a black disc or on nothing. */
export function IconButton({ label, onPress, size = 44, icon = 22, filled, style, ...rest }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={size < 40 ? 8 : 0}
      style={({ pressed }) => [styles.box, { width: size, height: size, borderRadius: size / 2, opacity: pressed ? 0.6 : 1 }, filled && styles.filled, style]}>
      <Icon {...rest} size={icon} color={filled ? co.paper : co.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  filled: { backgroundColor: co.ink },
});
