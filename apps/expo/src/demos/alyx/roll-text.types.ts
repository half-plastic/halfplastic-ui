import type { StyleProp, ViewStyle } from 'react-native';

export type RollTextProps = {
  children: string;
  width: number;
  height: number;
  size: number;
  color: string;
  weight?: 'medium' | 'semibold' | 'bold';
  align?: 'leading' | 'center' | 'trailing';
  /** Out of focus and gone; comes back through the blur. */
  hidden?: boolean;
  style?: StyleProp<ViewStyle>;
};
