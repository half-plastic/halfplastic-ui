import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  scrollTo,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnUI } from 'react-native-worklets';

import { BoardPage, FOLD, type PageHandle } from './board-page';
import { boards } from './data';
import { Header } from './header';

/** The other tabs are built one at a time once the first is up. */
const BUILD_STEP_MS = 160;

export type FeedHandle = { home: () => void };

/** The tabs and their pages, side by side. */
export function Feed({ ref }: { ref?: Ref<FeedHandle> }) {
  const { width: W } = useWindowDimensions();
  const pager = useAnimatedRef<Animated.ScrollView>();
  const position = useSharedValue(0);
  const reveal = useSharedValue(1);
  const allAtTop = useSharedValue(true);
  const [built, setBuilt] = useState(1);
  const pages = useRef<(PageHandle | null)[]>([]);

  useEffect(() => {
    if (built === boards.length) return;
    const t = setTimeout(() => setBuilt(built + 1), BUILD_STEP_MS);
    return () => clearTimeout(t);
  }, [built]);

  const go = (index: number) => {
    scheduleOnUI(() => {
      'worklet';
      scrollTo(pager, index * W, 0, true);
    });
  };

  useImperativeHandle(ref, () => ({
    // First back to "All"; already there, up to the top.
    home: () => {
      if (Math.round(position.get()) !== 0) go(0);
      else pages.current[0]?.toTop();
    },
  }));

  // The row above the tabs is All's alone. It fades during the swipe, but the
  // tabs only move up into its place, or back down, once the page has landed.
  const settle = (x: number) => {
    'worklet';
    const to = Math.round(x / W) === 0 && allAtTop.get() ? 1 : 0;
    if (reveal.get() !== to) reveal.set(withDelay(to ? 90 : 40, withTiming(to, FOLD)));
  };
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      position.set(e.contentOffset.x / W);
    },
    // Let go exactly on a page and there is no momentum to end.
    onEndDrag: (e) => {
      if (e.contentOffset.x % W === 0) settle(e.contentOffset.x);
    },
    onMomentumEnd: (e) => settle(e.contentOffset.x),
  });

  return (
    <View style={styles.fill}>
      <Animated.ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        bounces={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        scrollsToTop={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ width: W * boards.length }}>
        {boards.slice(0, built).map((board, i) => (
          <BoardPage
            key={board.id}
            ref={(h) => {
              pages.current[i] = h;
            }}
            board={board}
            reveal={reveal}
            allAtTop={allAtTop}
          />
        ))}
      </Animated.ScrollView>
      <Header position={position} reveal={reveal} onTab={go} />
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
