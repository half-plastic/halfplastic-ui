import { memo, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { DemoTile } from '@/components/demo-tile';
import type { Demo } from '@/data/demos';
import { DemoCard } from './demo-card';
import { SIDE, type RowLayout } from './layout';

type DemoRowProps = {
  demos: Demo[];
  columns: RowLayout['columns'];
  itemWidth: number;
  height: number;
  /** Whether its previews play. */
  live: boolean;
  /** The change of contents it came with. */
  change: number;
  /** Its place on screen at that change, from the top. Rows further down have none, and are simply there. */
  place: number | null;
  shown: SharedValue<number> | null;
  /** All its stills are drawn. */
  onReady: (change: number, place: number) => void;
};

/** Two tiles or one large card. Kept from drawing again unless something of its own changed, which matters mid-scroll. */
export const DemoRow = memo(function DemoRow({
  demos,
  columns,
  itemWidth,
  height,
  live,
  change,
  place,
  shown,
  onReady,
}: DemoRowProps) {
  const drawn = useRef(new Set<string>());
  const fade = useAnimatedStyle(() => ({ opacity: shown ? shown.get() : 1 }));

  const ready = (slug: string) => {
    drawn.current.add(slug);
    if (place !== null && drawn.current.size === demos.length) onReady(change, place);
  };

  return (
    <Animated.View style={[styles.row, { height }, fade]}>
      {demos.map((demo) =>
        columns === 1 ? (
          <DemoCard key={demo.slug} demo={demo} width={itemWidth} live={live} onReady={() => ready(demo.slug)} />
        ) : (
          <DemoTile key={demo.slug} demo={demo} width={itemWidth} live={live} onReady={() => ready(demo.slug)} />
        ),
      )}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SIDE,
  },
});
