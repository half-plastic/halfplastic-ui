import { useMemo } from 'react';
import type Animated from 'react-native-reanimated';
import { useAnimatedRef, useSharedValue } from 'react-native-reanimated';

import type { Pin } from './data';
import { useHost, type Source } from './flight';
import { masonry } from './layout';

/**
 * Lays out a grid and lets its pins open. The shared values say where the grid
 * is at any moment, so a pin can come home without being measured.
 */
export function useGrid(pins: Pin[], width: number, top: number) {
  const host = useHost();
  const scroller = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useSharedValue(0);
  const gridY = useSharedValue(0);
  const maxScroll = useSharedValue(0);
  const { placed, height } = useMemo(() => masonry(pins, width), [pins, width]);

  const open = (pin: Pin) => {
    // Swiping goes through the pins and skips the ads; an ad opens on its own.
    const set = pin.ad ? placed.filter((p) => p.pin === pin) : placed.filter((p) => !p.pin.ad);
    const source: Source = {
      pins: set.map((p) => p.pin),
      rects: set.map((p) => p.image),
      gridY,
      scrollY,
      maxScroll,
      scroller,
      top,
    };
    host.open(source, source.pins.indexOf(pin));
  };

  return { scroller, scrollY, gridY, maxScroll, placed, height, open };
}
