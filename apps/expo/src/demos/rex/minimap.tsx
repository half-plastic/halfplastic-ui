import { StyleSheet, View } from 'react-native';
import Animated, { clamp, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import type { Tab } from './model';
import { metrics, usePalette } from './theme';

const WIDE = 75.5;
const TALL = 49;
const PAD = 3.6;
const GAP = 2;

/** Which of the tab's panes is on screen. The lit block slides with the finger, over the others. */
export function Minimap({ tab, inset, shown }: { tab: Tab; inset: number; shown: SharedValue<number> }) {
  const palette = usePalette();
  const count = tab.panes.length;
  const { slide } = tab;
  const block = (WIDE - PAD * 2 - GAP * (count - 1)) / count;
  const fade = useAnimatedStyle(() => ({ opacity: shown.get() }));
  const lit = useAnimatedStyle(() => ({ transform: [{ translateX: clamp(slide.get(), -0.04, count - 0.96) * (block + GAP) }] }));
  if (count < 2) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.map, { top: inset + metrics.textTop - 1, backgroundColor: palette.map, boxShadow: `0 0 0 0.6px ${palette.mapEdge}, 0 1px 5px rgba(0,0,0,0.10)` }, fade]}>
      {tab.panes.map((p) => (
        <View key={p.id} style={[styles.block, { width: block, backgroundColor: palette.mapPane }]} />
      ))}
      <Animated.View style={[styles.block, styles.lit, { width: block, backgroundColor: palette.accent }, lit]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  map: {
    position: 'absolute',
    right: 12,
    width: WIDE,
    height: TALL,
    padding: PAD,
    gap: GAP,
    flexDirection: 'row',
    borderRadius: 6,
    borderCurve: 'continuous',
  },
  block: { height: TALL - PAD * 2, borderRadius: 3 },
  lit: { position: 'absolute', left: PAD, top: PAD },
});
