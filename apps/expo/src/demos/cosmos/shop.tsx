import { useImperativeHandle, useRef, useState, type ComponentRef, type Ref } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Price, T } from './bits';
import { Carousel } from './carousel';
import { shelves, tabs, type Shelf } from './data';
import { Tile } from './tile';
import { co, FOLD, GAP, TABS_H } from './theme';

export type ShopHandle = { toTop: () => void };

/** The shop tab: brands to swipe through, and rows of things under them. */
export function Shop({ ref }: { ref?: Ref<ShopHandle> }) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState(0);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const rows = useRef(0);
  const top = insets.top + TABS_H;
  const { brands, order } = tabs[tab];
  const over = useSharedValue(0);
  const veil = useAnimatedStyle(() => ({ opacity: over.get() }));

  useImperativeHandle(ref, () => ({ toTop: () => scroller.current?.scrollTo({ y: 0 }) }));

  const pick = (i: number) => {
    if (i === tab) scroller.current?.scrollTo({ y: 0 });
    else {
      // The paper fades off the new page, not the page in: glass won't show in anything see-through.
      over.set(1);
      over.set(withDelay(40, withTiming(0, { duration: 260 })));
      setTab(i);
      scroller.current?.scrollTo({ y: 0, animated: false });
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView
        ref={scroller}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: top + 23, paddingBottom: insets.bottom + 60 }}>
        <View key={tab}>
          <Carousel brands={brands} start={2} onShop={() => scroller.current?.scrollTo({ y: rows.current })} />
          <View onLayout={(e: LayoutChangeEvent) => (rows.current = e.nativeEvent.layout.y + 23)} style={styles.rows}>
            {order.map((id) => (
              <Row key={id} shelf={shelves[id]} />
            ))}
          </View>
        </View>
      </ScrollView>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.veil, veil]} />
      <Tabs tab={tab} onTab={pick} />
    </View>
  );
}

function Row({ shelf }: { shelf: Shelf }) {
  const { width: W } = useWindowDimensions();
  const width = Math.round(W * 0.43);
  const strip = useRef<ComponentRef<typeof ScrollView>>(null);
  const end = useRef(false);
  // The arrow runs the row to its end, and back.
  const run = () => {
    end.current = !end.current;
    if (end.current) strip.current?.scrollToEnd();
    else strip.current?.scrollTo({ x: 0 });
  };
  return (
    <View>
      <Pressable onPress={run} style={styles.heading} accessibilityRole="button" accessibilityLabel={shelf.title}>
        <T size={15.3} weight="medium">
          {shelf.title}
        </T>
        <Icon sf="chevron.right" ion="chevron-forward" size={13} color={co.faint} weight="semibold" />
      </Pressable>
      <ScrollView
        ref={strip}
        horizontal
        scrollsToTop={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: GAP, gap: GAP }}>
        {shelf.items.map((item) => (
          <Tile key={item.id} item={item} width={width} height={Math.round(width * 1.25)}>
            <View style={styles.words}>
              <T size={13.4} weight="medium" numberOfLines={1} style={styles.line}>
                {item.title}
              </T>
              <T size={13.4} color={co.soft} numberOfLines={1} style={styles.line}>
                {item.maker}
              </T>
              <View style={styles.price}>{item.price && <Price now={item.price} was={item.was} size={13.4} />}</View>
            </View>
          </Tile>
        ))}
      </ScrollView>
    </View>
  );
}

/** The categories, with a line that runs to the one you pick. */
function Tabs({ tab, onTab }: { tab: number; onTab: (i: number) => void }) {
  const insets = useSafeAreaInsets();
  const x = useSharedValue(0);
  const w = useSharedValue(0);
  const spots = useRef<{ x: number; width: number }[]>([]);
  const line = useAnimatedStyle(() => ({ width: w.get(), transform: [{ translateX: x.get() }] }));

  return (
    <View style={[styles.tabs, { height: insets.top + TABS_H }]}>
      <View style={styles.names}>
        {tabs.map(({ name }, i) => (
          <Pressable
            key={name}
            style={styles.tab}
            hitSlop={{ left: 14, right: 14, top: 8 }}
            onLayout={(e) => {
              const spot = e.nativeEvent.layout;
              spots.current[i] = spot;
              if (i !== tab) return;
              x.set(spot.x);
              w.set(spot.width);
            }}
            onPress={() => {
              onTab(i);
              const spot = spots.current[i];
              if (!spot) return;
              x.set(withSpring(spot.x, FOLD));
              w.set(withSpring(spot.width, FOLD));
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: i === tab }}
            accessibilityLabel={name}>
            <T size={15} weight="medium" color={i === tab ? co.text : '#7C7C7C'}>
              {name}
            </T>
          </Pressable>
        ))}
        <Animated.View pointerEvents="none" style={[styles.under, line]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: co.bg },
  veil: { backgroundColor: co.bg },
  rows: { marginTop: 24.5 },
  tabs: { position: 'absolute', left: 0, right: 0, top: 0, justifyContent: 'flex-end', backgroundColor: co.bg },
  names: { height: 44, marginLeft: 20, marginRight: 24, flexDirection: 'row', justifyContent: 'space-between' },
  tab: { height: 44, justifyContent: 'center' },
  under: { position: 'absolute', left: 0, bottom: 0.5, height: 2, borderRadius: 1, backgroundColor: co.text },
  heading: { alignSelf: 'flex-start', height: 49, paddingLeft: GAP, paddingRight: 12, flexDirection: 'row', alignItems: 'center', gap: 9 },
  words: { paddingTop: 8, height: 85 },
  line: { lineHeight: 19 },
  price: { height: 19, paddingTop: 1 },
});
