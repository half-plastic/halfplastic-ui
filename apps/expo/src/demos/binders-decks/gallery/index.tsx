import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Binder, Card } from '../data';
import { BinderGrid, type BinderGridHandle } from './binder-grid';
import { CardZoom } from './card-zoom';
import { Collections } from './collections';
import { TabBar } from './tab-bar';
import type { Rect } from './thumbs';

type OpenBinder = { binder: Binder; from: Rect | null; slot: string; key: number };
type OpenCard = { cards: Card[]; index: number; from: Rect; key: number };

/**
 * Mooligan, the collection side: Collections → a binder's grid → a
 * card, each opening out of the thing you tapped.
 */
export function Gallery() {
  const insets = useSafeAreaInsets();
  const [binder, setBinder] = useState<OpenBinder | null>(null);
  const [card, setCard] = useState<OpenCard | null>(null);
  // The tile whose card is up on the card screen leaves a gap in the grid (-1: none).
  // A shared value, so the gap opens in the very frame the card starts to move.
  const lifted = useSharedValue(-1);
  const keys = useRef(0);
  const grid = useRef<BinderGridHandle>(null);
  const zoom = useSharedValue(0);
  const boxOpen = useSharedValue(0);

  // The page steps back a little while a card is up in front of it.
  const stage = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(zoom.get(), [0, 1], [1, 0.94]) }],
  }));
  const shade = useAnimatedStyle(() => ({ opacity: zoom.get() * 0.55 }));

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.fill, stage]}>
        <Collections
          boxOpen={boxOpen}
          emptied={binder?.from ? binder.slot : null}
          onOpenBinder={(b, from, slot) => setBinder({ binder: b, from, slot, key: ++keys.current })}
        />
        {binder ? (
          <BinderGrid
            key={binder.key}
            ref={grid}
            binder={binder.binder}
            from={binder.from}
            onClosed={() => setBinder(null)}
            lifted={lifted}
            onOpenCard={(index, from) => setCard({ cards: binder.binder.cards, index, from, key: ++keys.current })}
          />
        ) : null}
        <TabBar bottom={insets.bottom > 0 ? insets.bottom - 13 : 12} dim={boxOpen} />
      </Animated.View>
      <Animated.View pointerEvents="none" style={[styles.shade, shade]} />

      {card ? (
        <CardZoom
          key={card.key}
          cards={card.cards}
          index={card.index}
          from={card.from}
          zoom={zoom}
          rectFor={(i) => grid.current?.tileRect(i) ?? null}
          lifted={lifted}
          onClosed={() => {
            lifted.set(-1);
            setCard(null);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  fill: {
    flex: 1,
  },
  shade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000',
  },
});
