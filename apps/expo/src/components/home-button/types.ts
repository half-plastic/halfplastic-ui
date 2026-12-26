import type { IconProps } from '@/components/icon';

export type HomeOption = Pick<IconProps, 'sf'> & { label: string; onPress: () => void };

export type HomeButtonProps = {
  size: number;
  onPress: () => void;
  /** What holding the button offers. */
  options: HomeOption[];
};
