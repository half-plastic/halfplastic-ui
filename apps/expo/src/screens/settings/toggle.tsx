import { Switch } from 'react-native';

import { colors } from '@/theme';
import { withTap } from '@/utils/haptics';
import type { ToggleProps } from './toggle.types';

export function Toggle({ label, value, onChange }: ToggleProps) {
  return (
    <Switch
      value={value}
      onValueChange={withTap(onChange)}
      accessibilityLabel={label}
      trackColor={{ false: 'rgba(255,255,255,0.16)', true: colors.accent }}
      thumbColor="#FFFFFF"
    />
  );
}
