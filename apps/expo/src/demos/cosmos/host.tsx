import { useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import type { Item } from './data';
import { useFlight } from './flight';
import type { Rect } from './layout';
import { Page } from './page';
import { HostContext, useStage } from './stage';

type Opened = { item: Item; from: Rect; id: number };

/**
 * A layer that opens pages over itself. The shop is one, and so is every page,
 * since the pictures at its foot open the same way.
 */
export function Host({ children, below = null }: { children: ReactNode; below?: SharedValue<boolean> | null }) {
  const [opened, setOpened] = useState<Opened | null>(null);
  const [live, setLive] = useState(false);
  const [landed, setLanded] = useState(false);
  const { pop } = useStage();
  const id = opened?.id ?? 0;
  const flight = useFlight(below, {
    onLanded: () => setLanded(true),
    onLeaving: () => {
      setLive(false);
      pop(id);
    },
    onGone: () => setOpened(null),
  });
  const { hidden } = flight;
  const behind = useAnimatedStyle(flight.behind);
  const dim = useAnimatedStyle(flight.dim);

  const host = useMemo(
    () => ({
      hidden,
      open: (item: Item, from: Rect) => {
        setOpened({ item, from, id: Date.now() });
        setLive(true);
        setLanded(false);
      },
    }),
    [hidden],
  );

  return (
    <View style={styles.fill}>
      <Animated.View
        style={[styles.fill, behind]}
        pointerEvents={live ? 'none' : 'auto'}
        accessibilityElementsHidden={live}
        importantForAccessibility={live ? 'no-hide-descendants' : 'auto'}>
        <HostContext value={host}>{children}</HostContext>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.dim, dim]} />
      {opened && (
        <View pointerEvents={live ? 'auto' : 'none'} style={StyleSheet.absoluteFill}>
          <Page key={opened.id} id={opened.id} item={opened.item} from={opened.from} flight={flight} landed={landed} Layer={Host} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  dim: { backgroundColor: '#000000' },
});
