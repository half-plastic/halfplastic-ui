import { Image } from 'expo-image';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import { GestureDetector, useNativeGesture, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
  interpolateColor,
  useAnimatedProps,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';
import { T } from './bits';
import { moreLike, type Pin } from './data';
import type { Flight } from './flight';
import { PinMedia } from './media';
import { Masonry } from './pin-card';
import { toggleLike, toggleSave, useMark } from './store';
import { MARGIN, pn, RADIUS } from './theme';
import { useToast } from './toast';
import { useGrid } from './use-grid';

/** The author's line and then the pins below come in after the page, as they do in the app. */
const AUTHOR_MS = 520;
const PINS_MS = 1500;
/** Pull this far, or flick this fast, and the pin goes home. */
const DISMISS_PULL = 90;
const DISMISS_FLICK = 350;

type Props = {
  pin: Pin;
  index: number;
  current: boolean;
  flight: Flight;
  chrome: SharedValue<number>;
  onDisplay?: () => void;
  onClose: () => void;
};

export function PinPage({ pin, index, current, flight, chrome, onDisplay, onClose }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { active, corners, flying, scrolls, k, take, drag, goHome, goBack } = flight;
  const pins = useMemo(() => moreLike(pin), [pin]);
  const grid = useGrid(pins, W, insets.top);
  const { scroller, scrollY, gridY, maxScroll } = grid;
  const pictureW = W - MARGIN * 2;

  const [author, setAuthor] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!current) return;
    const a = setTimeout(() => setAuthor(true), AUTHOR_MS);
    const b = setTimeout(() => setLoaded(true), PINS_MS);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [current]);

  const onScroll = useAnimatedScrollHandler((e) => {
    const y = e.contentOffset.y;
    scrollY.set(y);
    scrolls.modify((s) => {
      'worklet';
      s[index] = y;
      return s;
    });
  });

  // Runs alongside the page's own scrolling, and only takes the picture once
  // the page is at its top, or when it catches it in the air.
  const holding = useSharedValue(false);
  const scroll = useNativeGesture({});
  const pull = usePanGesture({
    simultaneousWith: scroll,
    activeOffsetY: 8,
    failOffsetX: [-14, 14],
    onActivate: () => {
      'worklet';
      holding.set(false);
    },
    onUpdate: (e) => {
      'worklet';
      if (!holding.get()) {
        if (!flying.get() && scrollY.get() > 0.5) return;
        holding.set(true);
        take(e.absoluteX, e.absoluteY);
        return;
      }
      drag(e.absoluteX, e.absoluteY);
    },
    onDeactivate: (e) => {
      'worklet';
      if (!holding.get()) return;
      holding.set(false);
      const far = e.translationY > DISMISS_PULL && e.velocityY > -DISMISS_FLICK;
      if (far || e.velocityY > DISMISS_FLICK) goHome(e.velocityX, e.velocityY);
      else goBack(e.velocityX, e.velocityY);
    },
  });

  const still = useAnimatedProps(() => ({ scrollEnabled: !flying.get() }));
  const chromeStyle = useAnimatedStyle(() => ({ opacity: chrome.get() }));
  const cornersStyle = useAnimatedStyle(() => ({ opacity: corners.get() }));
  // The corners keep their size on screen while everything around them is scaled.
  const pictureStyle = useAnimatedStyle(() => {
    const mine = active.get() === index;
    return {
      opacity: mine ? 1 : chrome.get(),
      borderRadius: mine && flying.get() ? RADIUS / Math.max(0.1, k.get()) : RADIUS,
    };
  });

  return (
    <GestureDetector gesture={pull}>
      <View style={styles.fill}>
        <GestureDetector gesture={scroll}>
          <Animated.ScrollView
            ref={scroller}
            animatedProps={still}
            onScroll={onScroll}
            scrollEventThrottle={16}
            bounces={false}
            contentInsetAdjustmentBehavior="never"
            showsVerticalScrollIndicator={false}
            onContentSizeChange={(_, h) => maxScroll.set(Math.max(0, h - H))}
            style={styles.unclipped}
            contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + 24 }}>
            {/* the page is solid from under the picture down, however small it is drawn */}
            <Animated.View
              pointerEvents="none"
              style={[styles.backing, { top: insets.top + Math.round((pictureW * pin.ratio) / 2) }, chromeStyle]}
            />
            <Animated.View style={[styles.picture, { height: Math.round(pictureW * pin.ratio) }, pictureStyle]}>
              <PinMedia pin={pin} onDisplay={onDisplay} />
            </Animated.View>
            {author && (
              <Animated.View
                pointerEvents="box-none"
                entering={FadeIn.duration(260)}
                style={[styles.lens, { top: insets.top + Math.round(pictureW * pin.ratio) - 52 }]}>
                <Animated.View style={chromeStyle}>
                  <Pressable style={styles.lensFace} accessibilityRole="button" accessibilityLabel="Search inside this picture">
                    <Icon sf="sparkle.magnifyingglass" ion="search" size={26} color="#FF5C46" weight="semibold" />
                  </Pressable>
                </Animated.View>
              </Animated.View>
            )}

            <Animated.View style={chromeStyle}>
              <Actions pin={pin} />
              <View style={styles.words}>
                {author && (
                  <Animated.View entering={FadeIn.duration(160)} style={styles.author}>
                    <Image source={pin.author.photo} style={styles.face} contentFit="cover" />
                    <T size={13}>{pin.author.name}</T>
                  </Animated.View>
                )}
                <Animated.View layout={LinearTransition.duration(160)} style={styles.titleRow}>
                  <T size={20} weight="medium" numberOfLines={1} style={styles.title}>
                    {pin.title}
                  </T>
                  <Pressable style={styles.chevron} hitSlop={8} accessibilityRole="button" accessibilityLabel="Show details">
                    <Icon sf="chevron.down" ion="chevron-down" size={11} color={pn.text} weight="bold" />
                  </Pressable>
                </Animated.View>
              </View>

              <View style={styles.heading}>
                {loaded ? (
                  <Animated.View entering={FadeIn.duration(200)}>
                    <T size={16} weight="medium">
                      More to explore
                    </T>
                  </Animated.View>
                ) : (
                  <Skeleton style={styles.headingSkeleton} />
                )}
              </View>
            </Animated.View>

            {/* its place is read off its layout, so it can't be inside the part that fades */}
            <Animated.View onLayout={(e) => gridY.set(e.nativeEvent.layout.y)} style={chromeStyle}>
              {loaded ? (
                <Animated.View entering={FadeIn.duration(240)}>
                  <Masonry placed={grid.placed} height={grid.height} onOpen={grid.open} />
                </Animated.View>
              ) : (
                <Animated.View exiting={FadeOut.duration(200)} style={styles.skeletons}>
                  <View style={styles.skeletonColumn}>
                    <Skeleton style={{ height: 176 }} />
                    <Skeleton style={{ height: 236 }} />
                  </View>
                  <View style={styles.skeletonColumn}>
                    <Skeleton style={{ height: 250 }} />
                    <Skeleton style={{ height: 162 }} />
                  </View>
                </Animated.View>
              )}
            </Animated.View>
          </Animated.ScrollView>
        </GestureDetector>

        <Animated.View pointerEvents="box-none" style={[styles.buttons, { top: insets.top + 4 }, cornersStyle]}>
          <Pressable onPress={onClose} style={styles.corner} accessibilityRole="button" accessibilityLabel="Back">
            <Icon sf="chevron.left" ion="chevron-back" size={25} color={pn.text} weight="medium" />
          </Pressable>
          <Pressable style={styles.corner} accessibilityRole="button" accessibilityLabel="More options">
            <Icon sf="ellipsis" ion="ellipsis-horizontal" size={29} color={pn.text} weight="bold" />
          </Pressable>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

function Actions({ pin }: { pin: Pin }) {
  const { liked, saved } = useMark(pin.id);
  const toast = useToast();
  const beat = useSharedValue(1);
  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: beat.get() }] }));

  const like = () => {
    toggleLike(pin.id);
    Haptics.impactAsync(liked ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium);
    beat.set(
      withSequence(withTiming(0.78, { duration: 90 }), withSpring(1, { duration: 420, dampingRatio: liked ? 1 : 0.42 })),
    );
  };
  const save = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (toggleSave(pin.id)) toast(pin);
  };

  return (
    <View style={styles.actions}>
      <Pressable
        onPress={like}
        hitSlop={10}
        style={styles.like}
        accessibilityRole="button"
        accessibilityState={{ selected: liked }}
        accessibilityLabel="Like">
        <Animated.View style={heartStyle}>
          <Icon sf={liked ? 'heart.fill' : 'heart'} ion={liked ? 'heart' : 'heart-outline'} size={29} color={liked ? pn.red : pn.text} weight="regular" />
        </Animated.View>
        <T size={13} weight="medium">
          {pin.likes + (liked ? 1 : 0)}
        </T>
      </Pressable>
      <Pressable hitSlop={8} accessibilityRole="button" accessibilityLabel="Comment">
        <View style={styles.flipped}>
          <Icon sf="message" ion="chatbubble-outline" size={28} color={pn.text} weight="regular" />
        </View>
      </Pressable>
      <Pressable hitSlop={8} accessibilityRole="button" accessibilityLabel="Share">
        <Icon sf="square.and.arrow.up" ion="share-outline" size={29} color={pn.text} weight="regular" />
      </Pressable>
      <View style={styles.gap} />
      {pin.visit && (
        <Pressable style={styles.action} accessibilityRole="button" accessibilityLabel="Visit site">
          <T size={16} weight="medium">
            Visit
          </T>
        </Pressable>
      )}
      <Pressable
        onPress={save}
        style={[styles.action, !saved && styles.save]}
        accessibilityRole="button"
        accessibilityState={{ selected: saved }}
        accessibilityLabel={saved ? 'Saved' : 'Save'}>
        <T size={16} weight="medium">
          {saved ? 'Saved' : 'Save'}
        </T>
      </Pressable>
    </View>
  );
}

/** A block standing in for something that is still loading, breathing between two greys. */
function Skeleton({ style }: { style: StyleProp<ViewStyle> }) {
  const glow = useSharedValue(1);
  useEffect(() => {
    glow.set(withRepeat(withTiming(0, { duration: 620, easing: Easing.inOut(Easing.quad) }), -1, true));
  }, [glow]);
  const breathing = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(glow.get(), [0, 1], [pn.skeletonLow, pn.skeletonHigh]),
  }));
  return <Animated.View style={[styles.skeleton, style, breathing]} />;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backing: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: pn.bg },
  unclipped: { overflow: 'visible' },
  picture: { marginHorizontal: MARGIN, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: pn.skeletonLow },
  lens: { position: 'absolute', right: 8 },
  lensFace: {
    width: 48,
    height: 48,
    borderRadius: 16,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#151519',
    boxShadow:
      '-7px 3px 12px rgba(126,214,232,0.65), 7px 7px 12px rgba(245,186,138,0.65), 4px -7px 12px rgba(178,140,226,0.55)',
  },
  actions: { height: 62, paddingLeft: 13, paddingRight: 8, flexDirection: 'row', alignItems: 'center', gap: 21 },
  like: { flexDirection: 'row', alignItems: 'center', gap: 7, marginRight: -10 },
  // Pinterest's bubble has its tail on the right.
  flipped: { transform: [{ scaleX: -1 }] },
  gap: { flex: 1 },
  action: {
    height: 48,
    minWidth: 79,
    marginLeft: -16,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: pn.button,
  },
  save: { backgroundColor: pn.red },
  words: { paddingHorizontal: 16 },
  author: { height: 20, flexDirection: 'row', alignItems: 'center', gap: 5 },
  face: { width: 16, height: 16, borderRadius: 8 },
  titleRow: { height: 38, flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1 },
  chevron: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: pn.button,
  },
  heading: { height: 51, paddingLeft: 12, justifyContent: 'center' },
  headingSkeleton: { width: 119, height: 15, borderRadius: 8, marginTop: 22 },
  skeleton: { borderRadius: RADIUS, borderCurve: 'continuous' },
  skeletons: { flexDirection: 'row', gap: MARGIN, paddingHorizontal: MARGIN },
  skeletonColumn: { flex: 1, gap: 16 },
  buttons: { position: 'absolute', left: 8, right: 8, flexDirection: 'row', justifyContent: 'space-between' },
  corner: {
    width: 48,
    height: 48,
    borderRadius: 16,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(18,18,20,0.86)',
  },
});
