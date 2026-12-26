import { useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedReaction, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { Pin } from './data';
import { HostContext, useFlight, type Source } from './flight';
import { PinPager } from './pin-pager';
import { pn } from './theme';

type Opened = { source: Source; index: number; id: number };

type Props = {
  children: ReactNode;
  /** Set while a pin is open, or on its way there. */
  covered?: SharedValue<boolean>;
  onOpen?: (pin: Pin) => void;
};

/**
 * A layer that opens pins over itself. The feed is one, and so is every open
 * pin, since its page has pins of its own; opening one of those stacks another
 * page on top, which flies home to the page below.
 */
export function PinHost({ children, covered, onOpen }: Props) {
  const [opened, setOpened] = useState<Opened | null>(null);
  const flight = useFlight(opened?.source ?? null, () => setOpened(null), covered);
  const { hidden, homing, progress, behind, dim } = flight;
  // The spring's last few points of travel shouldn't hold up the next scroll or tap.
  const [landing, setLanding] = useState(false);
  useAnimatedReaction(
    () => homing.get() && progress.get() < 0.06,
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setLanding, now);
    },
  );

  const behindStyle = useAnimatedStyle(behind);
  const dimStyle = useAnimatedStyle(dim);

  const host = useMemo(
    () => ({
      hidden,
      open: (source: Source, index: number) => {
        setOpened((o) => (o && !homing.get() ? o : { source, index, id: Date.now() }));
        onOpen?.(source.pins[index]);
      },
    }),
    [hidden, homing, onOpen],
  );

  return (
    <View style={styles.fill}>
      <Animated.View style={[styles.fill, styles.behind, behindStyle]}>
        <HostContext value={host}>{children}</HostContext>
      </Animated.View>
      <Animated.View pointerEvents={opened && !landing ? 'auto' : 'none'} style={[StyleSheet.absoluteFill, styles.dim, dimStyle]} />
      {opened && (
        <View pointerEvents={landing ? 'none' : 'auto'} style={StyleSheet.absoluteFill}>
          <PinPager key={opened.id} source={opened.source} index={opened.index} flight={flight} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  behind: { transformOrigin: 'top left' },
  dim: { backgroundColor: pn.bg },
});
