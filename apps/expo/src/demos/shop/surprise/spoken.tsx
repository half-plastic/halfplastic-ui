import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAnimatedReaction } from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { withTap } from '@/utils/haptics';
import { cellNear, collectionAt, type Cell } from './board-map';
import { COLLECTIONS } from './data';
import { card } from './theme';
import { FREE, type Board } from './use-board';

/** The board is one drawing, so VoiceOver gets this instead: the card in the middle, to open or to step on from. */
export function Spoken({ board, open, onOpen }: { board: Board; open: boolean; onOpen: (cell: Cell) => void }) {
  const [cell, setCell] = useState<Cell | null>(null);
  const { focusX, focusY, mode } = board;
  useAnimatedReaction(
    () => (mode.get() === FREE ? cellNear(focusX.get(), focusY.get()) : null),
    (now, before) => {
      if (now && (now.c !== before?.c || now.r !== before?.r)) scheduleOnRN(setCell, now);
    },
  );
  if (!cell || open) return null;
  const { title, kind } = COLLECTIONS[collectionAt(cell.c, cell.r)];
  return (
    <View pointerEvents="none" style={styles.fill}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={`${title}, ${kind}`}
        accessibilityHint="Opens the collection. Swipe up or down for another one."
        accessibilityActions={[{ name: 'activate' }, { name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={withTap((e) => {
          if (e.nativeEvent.actionName === 'activate') {
            scheduleOnUI(board.open, cell);
            onOpen(cell);
          } else {
            scheduleOnUI(board.glideTo, { c: cell.c + (e.nativeEvent.actionName === 'increment' ? 1 : -1), r: cell.r });
          }
        })}
        style={styles.card}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  card: { width: card.w, height: card.h },
});
