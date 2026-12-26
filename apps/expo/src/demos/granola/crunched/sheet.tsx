import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import type { Book } from './book';
import type { Fit } from './fit';

/** Longer than any screen's diagonal. */
const BOX = 1500;

/**
 * What is still lying flat of a sheet. It isn't a snapshot: the page itself
 * stays live, inside a huge box whose right edge runs along the fold. The box
 * is turned with the fold and the page turned back by as much, so the page
 * never moves, and the turned-over part is drawn by `flap.tsx`.
 */
export function Sheet({ index, book, fit, front, children }: { index: number; book: Book; fit: Fit; front: boolean; children: ReactNode }) {
  const { top, fold, lean } = book;
  const W = fit.width;

  const box = useAnimatedStyle(() => {
    const t = top.get();
    if (index < t) return { opacity: 0, transform: [{ rotate: '0rad' }, { translateX: -BOX * 2 }, { translateY: 0 }] };
    const d = index === t ? Math.max(0, fold.get()) : 0;
    // Flat: a plain upright box a bit wider than the screen, nothing to blur the text.
    if (d <= 0) return { opacity: 1, transform: [{ rotate: '0rad' }, { translateX: W - BOX }, { translateY: 0 }] };
    const a = lean.get();
    // Two points short of the fold, under the flap, so the clip's hard edge never shows.
    const edge = W * Math.cos(a) - d - 2;
    return { opacity: 1, transform: [{ rotate: `${-a}rad` }, { translateX: edge - BOX }, { translateY: -20 }] };
  });

  const page = useAnimatedStyle(() => {
    const t = top.get();
    const d = index === t ? Math.max(0, fold.get()) : 0;
    if (index < t || d <= 0) return { transform: [{ translateX: BOX - W }, { translateY: 0 }, { rotate: '0rad' }] };
    const a = lean.get();
    const edge = W * Math.cos(a) - d - 2;
    return { transform: [{ translateX: BOX - edge }, { translateY: 20 }, { rotate: `${a}rad` }] };
  });

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="box-none"
      collapsable={false}
      accessibilityElementsHidden={!front}
      importantForAccessibility={front ? 'auto' : 'no-hide-descendants'}>
      <Animated.View style={[styles.box, box]}>
        <Animated.View style={[styles.page, { width: W, height: fit.height }, page]}>{children}</Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', left: 0, top: 0, width: BOX, height: BOX, overflow: 'hidden', transformOrigin: '0px 0px 0px' },
  page: { position: 'absolute', left: 0, top: 0, transformOrigin: '0px 0px 0px' },
});
