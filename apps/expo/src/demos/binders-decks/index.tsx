import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { CardsView } from './cards-view';
import { SHOWCASE, START_INDEX } from './data';
import { Gallery } from './gallery';
import { bd } from './theme';

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/**
 * Mooligan, with a Lorcana collection, in two demos that are one app.
 *
 * "Cards" opens on a single card: foil that catches the light and a
 * liquid-glass scrubber to flip through the rest. Its menu button drops you
 * into the collection. "Gallery" opens on the collection: the box of
 * everything, the binders, a binder's grid. Tap any card there and you are
 * back on the card screen.
 */
function BindersDecks({ start }: { start: 'cards' | 'gallery' }) {
  const { height } = useWindowDimensions();
  const [gallery, setGallery] = useState(start === 'gallery');
  const [cards, setCards] = useState(start === 'cards');
  const away = useSharedValue(0);

  const cardsGone = () => setCards(false);
  const toGallery = () => {
    setGallery(true);
    // Give the collection a moment to build underneath, then let the card
    // screen drop away to show it.
    setTimeout(() => {
      away.set(
        withTiming(1, { duration: 460, easing: Easing.bezier(0.3, 0, 0.2, 1) }, (done) => {
          if (done) scheduleOnRN(cardsGone);
        }),
      );
    }, 140);
  };

  const drop = useAnimatedStyle(() => ({
    transform: [{ translateY: away.get() * height }],
  }));

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {gallery ? <Gallery /> : null}
      {cards ? (
        <Animated.View style={[StyleSheet.absoluteFill, drop]}>
          <CardsView cards={SHOWCASE} startIndex={START_INDEX} top="back" onTop={leave} left="menu" onLeft={toGallery} />
        </Animated.View>
      ) : null}
    </View>
  );
}

export function BindersDecksScreen() {
  return <BindersDecks start="cards" />;
}

export function BindersGalleryScreen() {
  return <BindersDecks start="gallery" />;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: bd.bg,
  },
});
