import { StyleSheet } from 'react-native';

import { Icon, type IconProps } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import * as Haptics from '@/utils/haptics';
import { metrics, tp } from './theme';

type Props = Pick<IconProps, 'sf' | 'ion' | 'size'> & { label: string; onPress?: () => void };

/** The soft round buttons that float over both screens. */
export function RoundButton({ sf, ion, size = 22, label, onPress }: Props) {
  return (
    <PressableScale
      scale={0.9}
      onPress={() => {
        Haptics.selectionAsync();
        onPress?.();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.button}>
      <Icon sf={sf} ion={ion} size={size} color={tp.pill} weight="semibold" />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: metrics.button,
    height: metrics.button,
    borderRadius: metrics.button / 2,
    backgroundColor: tp.raised,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 6px 14px rgba(30,24,10,0.22)',
  },
});
