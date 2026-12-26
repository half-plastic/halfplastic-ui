import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Image as RNImage, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { demos, type Demo } from '@/data/demos';
import { colors } from '@/theme';
import { largeCards, useFlag } from '@/utils/flags';
import { BottomBar } from './bottom-bar';
import { DemoRow } from './demo-row';
import { EndMark } from './end-mark';
import { Filters } from './filters';
import { HomeHeader } from './home-header';
import { Skeleton } from './skeleton';
import { rowsOf, useContents } from './use-contents';
import { useLiveRows } from './use-live-rows';

const SCROLL_TOP_THRESHOLD = 400;
/** Points a millisecond. Faster than this, no preview starts. */
const FAST = 1.2;
const EDGE = 14;

/** The stills come over the network while developing: fetched ahead, or the first look at each filter waits for them. */
const REMOTE_STILLS = demos.flatMap((d) => {
  const uri = d.preview ? RNImage.resolveAssetSource(d.preview.still as number)?.uri : undefined;
  return uri?.startsWith('http') ? [uri] : [];
});

export function Home() {
  const reducedMotion = useReducedMotion();
  const [filter, setFilter] = useState<string | null>(null);
  const large = useFlag(largeCards);

  const list = useAnimatedRef<Animated.FlatList<Demo[]>>();
  const scrollY = useSharedValue(0);
  const scrolledAt = useSharedValue(0);
  const calm = useSharedValue(0);
  const [far, setFar] = useState(false);

  // The chips and the bar show what has been asked for at once; the list follows.
  const { shown, layout, skeleton, reveal, onReady, arrives } = useContents({ filter, large, scrollY, list });
  const { row, stick } = layout;
  const rows = rowsOf(shown);
  const live = useLiveRows({ scrollY, calm, layout, count: rows.length, change: shown.id, hold: arrives });

  useEffect(() => {
    if (REMOTE_STILLS.length) Image.prefetch(REMOTE_STILLS, 'disk').catch(() => {});
  }, []);

  const onScroll = useAnimatedScrollHandler((e) => {
    const now = performance.now();
    const speed = Math.abs(e.contentOffset.y - scrollY.get()) / Math.max(1, now - scrolledAt.get());
    scrolledAt.set(now);
    scrollY.set(e.contentOffset.y);
    if (speed > FAST) {
      calm.set(0);
      calm.set(withDelay(120, withTiming(1, { duration: 0 })));
    }
  });

  // Cross the threshold → one React update, not one per frame.
  useAnimatedReaction(
    () => scrollY.get() > SCROLL_TOP_THRESHOLD,
    (past, prev) => {
      if (past !== prev) scheduleOnRN(setFar, past);
    },
  );

  const listStyle = useAnimatedStyle(() => ({ opacity: reveal.list.get() }));
  // The title and the filters ride along with the list until the filters reach the status bar.
  const headStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.min(scrollY.get(), stick) }] }));
  const edgeStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, (scrollY.get() - stick) / EDGE)) }));

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <Animated.View pointerEvents="box-none" style={[styles.head, headStyle]}>
        <HomeHeader layout={layout} scrollY={scrollY} />
        <View style={styles.filters}>
          <Filters selected={filter} onSelect={setFilter} />
        </View>
        <Animated.View pointerEvents="none" style={[styles.edge, edgeStyle]}>
          <LinearGradient colors={[colors.background, 'rgba(22,22,22,0)']} style={StyleSheet.absoluteFill} />
        </Animated.View>
      </Animated.View>
      <View pointerEvents="none" style={[styles.statusBar, { height: layout.top }]} />

      {skeleton ? <Skeleton contents={skeleton} reveal={reveal} scrollY={scrollY} /> : null}
      <Animated.View style={[styles.list, listStyle]}>
        <Animated.FlatList
          ref={list}
          data={rows}
          keyExtractor={(r) => `${shown.id}-${r[0].slug}`}
          renderItem={({ item, index }) => {
            const place = index >= shown.from && index < shown.to ? index - shown.from : null;
            return (
              <DemoRow
                demos={item}
                columns={row.columns}
                itemWidth={row.itemWidth}
                height={row.height}
                live={!reducedMotion && index >= live.from && index < live.to}
                change={shown.id}
                place={place}
                shown={place === null ? null : reveal.rows[place]}
                onReady={onReady}
              />
            );
          }}
          extraData={live}
          ListFooterComponent={
            <EndMark shown={shown.to === rows.length ? (reveal.rows[shown.to - shown.from - 1] ?? null) : null} />
          }
          getItemLayout={(_, index) => ({
            index,
            length: row.height,
            offset: layout.start + index * row.height,
          })}
          // Always drawn, so going back up to the first results never shows a gap.
          initialNumToRender={3}
          windowSize={5}
          onScroll={onScroll}
          scrollEventThrottle={16}
          contentContainerStyle={{
            paddingTop: layout.start,
            paddingBottom: layout.end,
            // However few results, the filters can stay where they are.
            minHeight: layout.screen + stick,
          }}
          showsVerticalScrollIndicator={false}
        />
      </Animated.View>

      <BottomBar
        bottom={layout.barBottom}
        large={large}
        onToggleLayout={() => largeCards.set(!large)}
        far={far}
        onScrollTop={() => list.current?.scrollToOffset({ offset: 0, animated: !reducedMotion })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  head: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1,
  },
  filters: {
    backgroundColor: colors.background,
  },
  edge: {
    height: EDGE,
  },
  statusBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1,
    backgroundColor: colors.background,
  },
  list: {
    flex: 1,
  },
});
