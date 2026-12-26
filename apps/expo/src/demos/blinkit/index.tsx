import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { CartProvider } from './cart';
import type { Category, Product } from './data';
import { Home } from './home';
import { Listing } from './listing';
import { ProductPager } from './product-pager';
import type { MeasureTile, OpenProduct, Rect } from './product-tile';

const PUSH = { duration: 480, dampingRatio: 1 } as const;
const EDGE = 24;

type Open = { list: Product[]; index: number; from: Rect; measureTile: MeasureTile; expanded: boolean; id: number };

/**
 * Blinkit's category browsing: the Categories tab → a category listing
 * (pushed like a native stack screen, with an edge swipe back) → product
 * cards that zoom out of the tapped tile and snap to full screen as you
 * scroll into them.
 */
export function BlinkitScreen() {
  return (
    <CartProvider>
      <Blinkit />
    </CartProvider>
  );
}

function Blinkit() {
  const { width } = useWindowDimensions();
  const [category, setCategory] = useState<Category | null>(null);
  // A product on a card's shelves opens over that card, so these stack up.
  const [cards, setCards] = useState<Open[]>([]);
  const darkStatus = cards.at(-1)?.expanded ?? true;
  const push = useSharedValue(0);
  const dragStart = useSharedValue(0);

  const openCategory = (c: Category) => {
    setCategory(c);
    push.set(withSpring(1, PUSH));
  };
  const back = () => {
    push.set(
      withSpring(0, PUSH, (done) => {
        if (done) scheduleOnRN(setCategory, null);
      }),
    );
  };

  const openProduct: OpenProduct = (list, index, from, measureTile) => {
    setCards((c) => [...c, { list, index, from, measureTile, expanded: false, id: Date.now() }]);
  };
  // These take the card's id so every card gets the same two functions, and
  // one expanding doesn't redraw the pages of the rest.
  const setExpanded = (id: number, expanded: boolean) =>
    setCards((c) => c.map((o) => (o.id === id ? { ...o, expanded } : o)));
  const removeCard = (id: number) => setCards((c) => c.filter((o) => o.id !== id));

  // Swipe from the left edge to go back, like a native stack.
  const edge = usePanGesture({
    activeOffsetX: 8,
    onActivate: () => {
      'worklet';
      dragStart.set(push.get());
    },
    onUpdate: (e) => {
      'worklet';
      push.set(Math.min(1, Math.max(0, dragStart.get() - e.translationX / width)));
    },
    onDeactivate: (e) => {
      'worklet';
      const goBack = e.velocityX > 500 || (e.velocityX > -200 && push.get() < 0.5);
      if (goBack) {
        push.set(
          withSpring(0, { ...PUSH, velocity: -e.velocityX / width }, (done) => {
            if (done) scheduleOnRN(setCategory, null);
          }),
        );
      } else {
        push.set(withSpring(1, { ...PUSH, velocity: -e.velocityX / width }));
      }
    },
  });

  const homeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -push.get() * width * 0.3 }],
  }));
  const homeDim = useAnimatedStyle(() => ({ opacity: push.get() * 0.08 }));
  const listingStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - push.get()) * width }],
    shadowOpacity: interpolate(push.get(), [0, 1], [0, 0.18]),
  }));

  return (
    <View style={styles.root}>
      <StatusBar style={darkStatus ? 'dark' : 'light'} animated />
      <Animated.View style={[StyleSheet.absoluteFill, homeStyle]}>
        <Home onOpenCategory={openCategory} />
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.dim, homeDim]} />
      </Animated.View>

      {category && (
        <Animated.View style={[StyleSheet.absoluteFill, styles.pushed, listingStyle]}>
          <Listing
            key={category.id}
            title={category.name}
            onBack={back}
            onOpenProduct={openProduct}
          />
          <GestureDetector gesture={edge}>
            <View style={styles.edge} />
          </GestureDetector>
        </Animated.View>
      )}

      {cards.map((o) => (
        <ProductPager
          key={o.id}
          id={o.id}
          list={o.list}
          index={o.index}
          from={o.from}
          measureTile={o.measureTile}
          onExpandedChange={setExpanded}
          onOpenProduct={openProduct}
          onClosed={removeCard}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  dim: { backgroundColor: '#000' },
  pushed: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowRadius: 16,
    shadowOffset: { width: -4, height: 0 },
  },
  edge: { position: 'absolute', left: 0, top: 0, bottom: 0, width: EDGE },
});
