import type { ReactNode } from 'react';
import type { SFSymbol } from 'expo-symbols';

import type { Scheme } from './theme';

export type MenuItem = { label: string; sf?: SFSymbol; on?: boolean; destructive?: boolean; onPress: () => void };

export type MenuProps = {
  label: string;
  /** Separated by lines. */
  groups: { title?: string; items: MenuItem[] }[];
  width: number;
  height: number;
  scheme: Scheme;
  /** What it looks like closed. */
  children: ReactNode;
};
