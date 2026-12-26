import { memo, useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import type { Pane } from './model';
import { draw } from './screen';
import { CELL, metrics, mono, usePalette } from './theme';

type Props = {
  pane: Pane;
  width: number;
  height: number;
  /** Safe area above, to the middle of which nothing prints. */
  inset: number;
  /** It has the keyboard: the cursor is solid. */
  focused: boolean;
  /** It fills the screen, so it scrolls and can be tapped. */
  live: boolean;
  /** Height of the keyboard. */
  keyboard: SharedValue<number>;
  onPress: () => void;
};

/** One terminal: a page of monospaced text with a cursor laid over it. */
export const PaneView = memo(function PaneView({ pane, width, height, inset, focused, live, keyboard, onPress }: Props) {
  const palette = usePalette();
  const cols = columns(width);
  const top = inset + metrics.textTop;
  const rows = Math.floor((height - top - metrics.textBottom) / CELL.h);
  const { lines, cursor } = draw(pane, cols, rows);
  const pad = (width - cols * CELL.w) / 2;

  const scroll = useRef<ScrollViewInstance>(null);
  const count = lines.length;
  useEffect(() => {
    if (count > rows) scroll.current?.scrollToEnd({ animated: true });
  }, [count, rows]);

  // Text that would end up under the keys is carried up by as much as it needs.
  const end = Math.min(top + count * CELL.h, height - metrics.textBottom);
  const lift = useAnimatedStyle(() => {
    const over = end - (height - keyboard.get() - metrics.chipsUp - 18);
    return { transform: [{ translateY: keyboard.get() > 0 ? -Math.max(0, over) : 0 }] };
  });

  return (
    <Animated.View style={[{ width, height }, lift]}>
      <ScrollView
        ref={scroll}
        scrollEnabled={live}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        keyboardDismissMode="none"
        keyboardShouldPersistTaps="always"
        scrollsToTop={false}
        contentContainerStyle={{ minHeight: height, paddingTop: top, paddingBottom: metrics.textBottom, paddingLeft: pad }}>
        <Pressable haptic={false} disabled={!live} onPress={onPress} accessibilityLabel={`${pane.program} terminal`} accessibilityHint="Opens the keyboard" style={styles.fill}>
          <Text allowFontScaling={false} style={[mono, { color: palette.ink.fg, width: cols * CELL.w + 12 }]}>
            {lines.map((line, i) => (
              <Text key={i}>
                {line.map((run, j) => (
                  <Text
                    key={j}
                    style={[
                      run.c && { color: palette.ink[run.c] },
                      run.b && styles.bold,
                      run.i && styles.italic,
                      run.u && styles.under,
                      run.bg && { backgroundColor: palette.bar, color: palette.barInk },
                    ]}>
                    {run.t}
                  </Text>
                ))}
                {i < count - 1 ? '\n' : ''}
              </Text>
            ))}
          </Text>
          <View
            style={[
              styles.cursor,
              { left: cursor.col * CELL.w, top: cursor.row * CELL.h, borderColor: palette.accent },
              focused && { backgroundColor: palette.accent },
            ]}>
            {focused && cursor.under.trim() !== '' && (
              <Text allowFontScaling={false} style={[mono, styles.beneath]}>
                {cursor.under}
              </Text>
            )}
          </View>
        </Pressable>
      </ScrollView>
    </Animated.View>
  );
});

/** Whole cells that fit across, leaving about ten points at each side. */
export const columns = (width: number) => Math.floor((width - 18) / CELL.w);

const styles = StyleSheet.create({
  fill: { flexGrow: 1 },
  bold: { fontWeight: '700' },
  italic: { fontStyle: 'italic' },
  under: { textDecorationLine: 'underline' },
  cursor: { position: 'absolute', width: 8, height: CELL.h, borderWidth: 1 },
  beneath: { color: '#FFFFFF', marginLeft: -1, marginTop: -1, width: 12 },
});
