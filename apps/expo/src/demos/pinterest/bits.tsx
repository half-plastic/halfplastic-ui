import { StyleSheet, Text, type TextProps } from 'react-native';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { font, pn } from './theme';

type TProps = TextProps & { size?: number; weight?: keyof typeof font; color?: string };

/** Text in Figtree, the nearest free face to Pinterest's own. */
export function T({ size = 13, weight = 'regular', color = pn.text, style, ...rest }: TProps) {
  return <Text {...rest} style={[{ fontFamily: font[weight], fontSize: size, color }, style]} />;
}

/** The three dots by a pin. */
export function More({ size = 15 }: { size?: number }) {
  return (
    <Pressable style={styles.more} hitSlop={8} accessibilityRole="button" accessibilityLabel="More options">
      <Icon sf="ellipsis" ion="ellipsis-horizontal" size={size} color={pn.text} weight="bold" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  more: { width: 24, height: 20, alignItems: 'center', justifyContent: 'center' },
});
