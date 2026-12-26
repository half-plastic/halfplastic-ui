import { Image } from 'expo-image';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolate,
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { T } from './bits';
import { boards } from './data';
import { pn, ROW_H, STRIP_H } from './theme';

type Props = {
  /** Which page is showing, with the fraction of a swipe. */
  position: SharedValue<number>;
  reveal: SharedValue<number>;
  onTab: (index: number) => void;
};

/** The wordmark row and the tabs. They float over the pages, which bring the backgrounds. */
export function Header({ position, reveal, onTab }: Props) {
  const { width: W } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const strip = useAnimatedRef<Animated.ScrollView>();
  const lefts = useSharedValue<number[]>(boards.map(() => 0));
  const widths = useSharedValue<number[]>(boards.map(() => 0));
  const contentW = useSharedValue(0);
  const pages = boards.map((_, i) => i);

  // Keeps the tab you're heading for near the middle.
  useAnimatedReaction(
    () => interpolate(position.get(), pages, lefts.get()) + interpolate(position.get(), pages, widths.get()) / 2,
    (middle, last) => {
      if (last === null || middle === last || contentW.get() === 0) return;
      scrollTo(strip, Math.min(Math.max(0, contentW.get() - W), Math.max(0, middle - W / 2)), 0, false);
    },
  );

  const placeStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (reveal.get() - 1) * ROW_H }] }));
  const rowStyle = useAnimatedStyle(() => ({
    opacity:
      interpolate(reveal.get(), [0, 0.6], [0, 1], 'clamp') * interpolate(position.get(), [0.45, 0.9], [1, 0], 'clamp'),
  }));
  const lineStyle = useAnimatedStyle(() => ({
    width: interpolate(position.get(), pages, widths.get(), 'clamp'),
    transform: [{ translateX: interpolate(position.get(), pages, lefts.get(), 'clamp') }],
  }));

  return (
    <Animated.View pointerEvents="box-none" style={[styles.header, { top: insets.top }, placeStyle]}>
      <Animated.View pointerEvents="box-none" style={[styles.row, rowStyle]}>
        <Image source={require('@/assets/pinterest/wordmark.webp')} style={styles.wordmark} accessibilityLabel="Pinterest" />
        <View style={styles.buttons}>
          <Pressable style={styles.button} hitSlop={5} accessibilityRole="button" accessibilityLabel="Create">
            <Icon sf="plus" ion="add" size={27} color={pn.text} weight="regular" />
          </Pressable>
          <Pressable style={styles.button} hitSlop={5} accessibilityRole="button" accessibilityLabel="Messages">
            <Icon sf="ellipsis.message" ion="chatbubble-ellipses-outline" size={29} color={pn.text} weight="regular" />
            <View style={styles.unread} />
          </Pressable>
        </View>
      </Animated.View>
      <Animated.ScrollView
        ref={strip}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollsToTop={false}
        style={styles.strip}
        onContentSizeChange={(w) => contentW.set(w)}
        contentContainerStyle={styles.tabs}>
        {boards.map((b, i) => (
          <Pressable
            key={b.id}
            onPress={() => onTab(i)}
            hitSlop={{ left: 12, right: 12 }}
            style={styles.tab}
            onLayout={(e) => {
              const { x, width } = e.nativeEvent.layout;
              lefts.modify((v) => {
                'worklet';
                v[i] = x;
                return v;
              });
              widths.modify((v) => {
                'worklet';
                v[i] = width;
                return v;
              });
            }}
            accessibilityRole="tab"
            accessibilityLabel={b.name}>
            <T size={16.8} weight="medium">
              {b.name}
            </T>
          </Pressable>
        ))}
        <Animated.View pointerEvents="none" style={[styles.line, lineStyle]} />
      </Animated.ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  header: { position: 'absolute', left: 0, right: 0 },
  row: {
    height: ROW_H,
    paddingLeft: 16,
    paddingRight: 17,
    paddingTop: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wordmark: { width: 142, height: 26 },
  buttons: { flexDirection: 'row', gap: 12 },
  // Black on the black of "All", so the backing only shows once a cover slides under it.
  button: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.85)',
  },
  unread: { position: 'absolute', right: 1, top: 2, width: 6, height: 6, borderRadius: 3, backgroundColor: pn.red },
  strip: { height: STRIP_H, flexGrow: 0 },
  tabs: { paddingHorizontal: 18, gap: 24 },
  tab: { height: STRIP_H, justifyContent: 'center' },
  line: { position: 'absolute', left: 0, top: 38, height: 2, backgroundColor: pn.text },
});
