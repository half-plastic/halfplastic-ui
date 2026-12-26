import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue, withTiming } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';

import { cf } from '../theme';
import { Dots, firstFor } from './dots';
import { PAGE } from './layout';

type Props = {
  /** How many pages, and how far apart. */
  pages: number;
  stride: number;
  /** The page it opens on. */
  start?: number;
  /** "view all 46 lists", in three parts because the number is bold. */
  all: [string, string, string];
  onAll?: () => void;
  /** How far under the row the dots are. */
  drop?: number;
  children: ReactNode;
};

/** A row that turns a page at a time, with its dots and a way to see the rest underneath. */
export function Shelf({ pages, stride, start = 0, all, onAll, drop = 0, children }: Props) {
  const opening = Math.min(start, pages - 1);
  const at = useSharedValue(opening);
  const first = useSharedValue(firstFor(opening, 0, pages));

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      const now = Math.min(pages - 1, Math.max(0, Math.round(e.contentOffset.x / stride)));
      if (now === at.get()) return;
      at.set(now);
      // A run of swipes never comes to rest, and the dots mustn't lose the page.
      const f = first.get();
      if (now < f - 1 || now > f + 3) first.set(withTiming(firstFor(now, Math.round(f), pages), { duration: 160 }));
    },
    onMomentumEnd: () => {
      first.set(withTiming(firstFor(at.get(), Math.round(first.get()), pages), { duration: 160 }));
    },
  });

  return (
    <View>
      <Animated.ScrollView
        horizontal
        onScroll={onScroll}
        scrollEventThrottle={16}
        snapToInterval={stride}
        decelerationRate="fast"
        disableIntervalMomentum
        showsHorizontalScrollIndicator={false}
        scrollEnabled={pages > 1}
        contentOffset={{ x: opening * stride, y: 0 }}
        contentContainerStyle={styles.row}>
        {children}
      </Animated.ScrollView>
      <View style={[styles.foot, { marginTop: drop }]}>
        <Dots count={pages} at={at} first={first} />
        <Pressable onPress={onAll} accessibilityRole="button" accessibilityLabel={all.join('')} hitSlop={{ top: 8, bottom: 12, left: 16, right: 16 }} style={({ pressed }) => pressed && styles.pressed}>
          <Text style={styles.all} allowFontScaling={false}>
            {all[0]}
            <Text style={styles.number}>{all[1]}</Text>
            {all[2]}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: PAGE.side },
  foot: { height: 24, marginLeft: 21, marginRight: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  all: { fontFamily: cf.text, fontSize: 14, letterSpacing: -0.38, color: '#3F3D42' },
  number: { fontFamily: cf.bold },
  pressed: { opacity: 0.5 },
});
