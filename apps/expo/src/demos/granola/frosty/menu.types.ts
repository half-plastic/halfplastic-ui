import type { ReactNode } from 'react';

export type MenuProps = {
  label: string;
  width: number;
  height: number;
  items: { label: string; on: boolean; onPress: () => void }[];
  children: ReactNode;
};
