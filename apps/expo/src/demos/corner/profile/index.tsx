import { useFonts } from 'expo-font';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { cancelAnimation, useAnimatedReaction, useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { fontFiles, SPRING } from '../theme';
import { Header, PhotosHeader } from './header';
import { PAGE } from './layout';
import { PhotosPage } from './photos-page';
import { ProfilePage } from './profile-page';
import { Wash } from './wash';

const FONTS = { ...fontFiles, 'Corner-Pixel': require('@/assets/corner/profile/PressStart2P.ttf') };

/** In the recording the photos come up a few frames behind the page they are on. */
const PHOTOS_LATE = 60;

/**
 * A friend's places on Corner: scroll past the portrait and their name takes
 * its place in the title row; "view all photos" brings the years.
 */
export function CornerProfileScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const top = Math.max(insets.top, 20);
  const [loaded] = useFonts(FONTS);
  const [photos, setPhotos] = useState(false);
  const [following, setFollowing] = useState(true);
  // The years are built once the screen has been pushed in, before anyone asks for them.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 700);
    return () => clearTimeout(t);
  }, []);

  const named = useSharedValue(0);
  /** 0 on the profile, 1 on the photos. */
  const open = useSharedValue(0);
  const seen = useSharedValue(0);
  const start = useSharedValue(0);
  const held = useSharedValue(false);

  useAnimatedReaction(
    () => open.get() > 0.5,
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setPhotos, now);
    },
  );
  // The edge listens until the photos are quite gone. Switched off as they cross the middle, it would drop the finger that is moving them.
  const [edgeOn, setEdgeOn] = useState(false);
  useAnimatedReaction(
    () => open.get() > 0.01,
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setEdgeOn, now);
    },
  );

  /** Whether they have been to the photos, which the strip doesn't say it leads to. */
  const [found, setFound] = useState(false);
  const goPhotos = () => {
    setFound(true);
    open.set(withSpring(1, SPRING));
    seen.set(withDelay(PHOTOS_LATE, withSpring(1, SPRING)));
  };
  const goProfile = () => {
    open.set(withSpring(0, SPRING));
    seen.set(withSpring(0, SPRING));
  };

  const letGo = (speed: number) => {
    'worklet';
    if (!held.get()) return;
    held.set(false);
    const to = speed > 400 || (speed > -200 && open.get() < 0.5) ? 0 : 1;
    const spring = { ...SPRING, velocity: Math.max(-6, Math.min(6, -speed / width)) };
    open.set(withSpring(to, spring));
    seen.set(withSpring(to, spring));
  };

  const edge = usePanGesture({
    activeOffsetX: 8,
    failOffsetX: -4,
    onActivate: (e) => {
      'worklet';
      held.set(true);
      cancelAnimation(open);
      cancelAnimation(seen);
      start.set(open.get() + e.translationX / width);
    },
    onUpdate: (e) => {
      'worklet';
      const p = Math.min(1, Math.max(0, start.get() - e.translationX / width));
      open.set(p);
      seen.set(p);
    },
    onDeactivate: (e) => {
      'worklet';
      letGo(e.velocityX);
    },
    // A drag the system takes away ends here only.
    onFinalize: () => {
      'worklet';
      letGo(0);
    },
  });

  const profile = useAnimatedStyle(() => ({ opacity: 1 - open.get(), transform: [{ translateX: -width * open.get() }] }));
  const gallery = useAnimatedStyle(() => ({ transform: [{ translateX: width * (1 - open.get()) }] }));

  if (!loaded) return <View style={styles.screen} />;
  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <Wash />
      <Animated.View
        style={[StyleSheet.absoluteFill, { top: top + PAGE.head }, profile]}
        pointerEvents={photos ? 'none' : 'auto'}
        accessibilityElementsHidden={photos}
        importantForAccessibility={photos ? 'no-hide-descendants' : 'auto'}>
        <ProfilePage bottom={insets.bottom} named={named} onPhotos={goPhotos} hint={!found} />
      </Animated.View>
      <Animated.View
        style={[StyleSheet.absoluteFill, gallery]}
        pointerEvents={photos ? 'box-none' : 'none'}
        accessibilityElementsHidden={!photos}
        importantForAccessibility={photos ? 'auto' : 'no-hide-descendants'}>
        <PhotosPage top={top + PAGE.head} bottom={insets.bottom} build={ready} open={open} seen={seen} />
      </Animated.View>
      <Header
        top={top}
        open={open}
        named={named}
        covered={photos}
        following={following}
        onFollow={setFollowing}
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      />
      <PhotosHeader top={top} open={open} onBack={goProfile} shown={photos} />
      <GestureDetector gesture={edge}>
        <View style={[styles.edge, { top: top + PAGE.head }]} pointerEvents={edgeOn ? 'auto' : 'none'} collapsable={false} />
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#ECE9ED', overflow: 'hidden' },
  edge: { position: 'absolute', left: 0, bottom: 0, width: 18 },
});
