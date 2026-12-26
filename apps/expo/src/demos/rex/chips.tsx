import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { clamp, useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Glass } from './glass';
import { Mark } from './marks';
import type { Tab } from './model';
import { metrics, SLIDE, usePalette } from './theme';

const SLOT = 32;
const PLUS = 31.4;
const GAP = 8;
const FULL = 160;

type Props = { tab: Tab; width: number; keyboard: SharedValue<number>; onPane: (index: number) => void; onAdd: () => void };

/** The strip of panes at the foot of the terminal, and the + that opens another. It rides on the keyboard. */
export function Chips({ tab, width, keyboard, onPane, onAdd }: Props) {
  const palette = usePalette();
  const count = tab.panes.length;
  const { slide } = tab;
  // One pane needs no strip: the capsule grows out of the + when there is a second.
  const wide = useSharedValue(count > 1 ? count * SLOT : 0);
  useEffect(() => {
    wide.set(withSpring(count > 1 ? count * SLOT : 0, SLIDE));
  }, [count, wide]);

  const ride = useAnimatedStyle(() => {
    const up = keyboard.get();
    return { transform: [{ translateY: -(up + clamp(up / FULL, 0, 1) * (metrics.chipsUp - metrics.chips)) }] };
  });
  const capsule = useAnimatedStyle(() => {
    const w = wide.get();
    const shown = clamp(w / (SLOT * 2), 0, 1);
    const total = w + GAP * shown + PLUS;
    return { width: Math.max(w, SLOT * 2), transform: [{ translateX: (width - total) / 2 - (Math.max(w, SLOT * 2) - w) / 2 }, { scale: Math.max(0.001, shown) }] };
  });
  const plus = useAnimatedStyle(() => {
    const w = wide.get();
    const total = w + GAP * clamp(w / (SLOT * 2), 0, 1) + PLUS;
    return { transform: [{ translateX: (width + total) / 2 - PLUS }] };
  });
  const lit = useAnimatedStyle(() => ({ transform: [{ translateX: clamp(slide.get(), -0.05, count - 0.95) * SLOT }] }));

  return (
    <Animated.View pointerEvents="box-none" style={[styles.bar, ride]}>
      <Animated.View style={[styles.piece, capsule]}>
        <Glass style={styles.capsule}>
          <Animated.View style={[styles.lit, { backgroundColor: palette.chip }, lit]} />
          {tab.panes.map((pane, i) => (
            <Pressable
              key={pane.id}
              hitSlop={{ top: 12, bottom: 10 }}
              onPress={() => onPane(i)}
              accessibilityRole="tab"
              accessibilityLabel={`Pane ${i + 1}, ${pane.program}`}
              accessibilityState={{ selected: i === tab.active }}
              style={styles.slot}>
              <Mark program={pane.program} color={palette.text} />
            </Pressable>
          ))}
        </Glass>
      </Animated.View>
      <Animated.View style={[styles.piece, plus]}>
        <Pressable hitSlop={{ top: 12, bottom: 10, right: 10, left: 3 }} onPress={onAdd} accessibilityRole="button" accessibilityLabel="New pane">
          <Glass interactive style={styles.plus}>
            <View pointerEvents="none">
              <Icon sf="plus" ion="add" size={13} weight="semibold" color={palette.text} />
            </View>
          </Glass>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const H = metrics.chipH;
const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, bottom: metrics.chips - H / 2, height: H },
  piece: { position: 'absolute', left: 0, top: 0, height: H },
  capsule: { flex: 1, borderRadius: H / 2, flexDirection: 'row' },
  slot: { width: SLOT, height: H, alignItems: 'center', justifyContent: 'center' },
  lit: { position: 'absolute', left: 2, top: 1.7, width: SLOT - 4, height: H - 3.4, borderRadius: (H - 3.4) / 2 },
  plus: { width: PLUS, height: H, borderRadius: H / 2, alignItems: 'center', justifyContent: 'center' },
});
