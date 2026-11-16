import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View, type ViewInstance } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { CartProvider } from './cart';
import type { Category, Product } from './data';
import { Home } from './home';
import { Listing } from './listing';
import { ProductPager } from './product-pager';
import type { Rect } from './product-tile';

const PUSH = { duration: 480, dampingRatio: 1 } as const;
const EDGE = 24;

type Open = { list: Product[]; index: number; from: Rect; key: number };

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
  const [open, setOpen] = useState<Open | null>(null);
  const [darkStatus, setDarkStatus] = useState(true);
  const push = useSharedValue(0);
  const dragStart = useSharedValue(0);
  const tiles = useRef(new Map<string, ViewInstance>());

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

  const registerTile = (id: string, view: ViewInstance | null) => {
    if (view) tiles.current.set(id, view);
    else tiles.current.delete(id);
  };
  const measureTile = (id: string) =>
    new Promise<Rect | null>((resolve) => {
      const v = tiles.current.get(id);
      if (!v) return resolve(null);
      v.measureInWindow((x, y, w, h) => resolve(w > 0 ? { x, y, width: w, height: h } : null));
    });

  const openProduct = (list: Product[], index: number, from: Rect) => {
    setDarkStatus(false);
    setOpen({ list, index, from, key: Date.now() });
  };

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
            registerTile={registerTile}
          />
          <GestureDetector gesture={edge}>
            <View style={styles.edge} />
          </GestureDetector>
        </Animated.View>
      )}

      {open && (
        <ProductPager
          key={open.key}
          list={open.list}
          index={open.index}
          from={open.from}
          measureTile={measureTile}
          onExpandedChange={(e) => setDarkStatus(e)}
          onClosed={() => {
            setOpen(null);
            setDarkStatus(true);
          }}
        />
      )}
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
