import { useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedScrollHandler } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { T } from './bits';
import { pinById, type Pin } from './data';
import { Masonry } from './pin-card';
import { useSavedIds } from './store';
import { pn } from './theme';
import { useGrid } from './use-grid';

const TITLE_H = 60;

/** Everything you've saved, newest first. */
export function Saved() {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const ids = useSavedIds();
  const pins = useMemo(() => ids.map((id): Pin => ({ ...pinById[id], ad: undefined, collection: undefined })), [ids]);
  const grid = useGrid(pins, W, insets.top + TITLE_H);
  const { scroller, scrollY, gridY, maxScroll } = grid;
  const onScroll = useAnimatedScrollHandler((e) => scrollY.set(e.contentOffset.y));

  return (
    <View style={styles.fill}>
      <Animated.ScrollView
        ref={scroller}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        onContentSizeChange={(_, h) => maxScroll.set(Math.max(0, h - H))}
        contentContainerStyle={{ paddingTop: insets.top + TITLE_H, paddingBottom: insets.bottom + 90 }}>
        <View onLayout={(e) => gridY.set(e.nativeEvent.layout.y)}>
          <Masonry placed={grid.placed} height={grid.height} onOpen={grid.open} />
        </View>
        {pins.length === 0 && (
          <T size={15} color={pn.soft} style={styles.empty}>
            Pins you save show up here.
          </T>
        )}
      </Animated.ScrollView>
      <View style={[styles.title, { height: insets.top + TITLE_H }]}>
        <T size={28} weight="bold">
          Your saved pins
        </T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: pn.bg },
  title: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 16, paddingBottom: 12, justifyContent: 'flex-end', backgroundColor: pn.bg },
  empty: { textAlign: 'center', marginTop: 60 },
});
