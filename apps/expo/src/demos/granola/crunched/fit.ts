import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

import { DESIGN } from './theme';

export type Fit = {
  width: number;
  height: number;
  /** Sizes: how much wider this screen is than the recording's. */
  k: number;
  /** Places down the page. */
  y: (v: number) => number;
};

export function useFit(): Fit {
  const { width, height } = useWindowDimensions();
  return useMemo(
    () => ({ width, height, k: width / DESIGN.width, y: (v: number) => (v * height) / DESIGN.height }),
    [width, height],
  );
}
