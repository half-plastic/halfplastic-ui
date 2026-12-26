import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, useCompetingGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { CollectionAvatar } from './bits';
import { Details } from './details';
import { MaskedView } from './masked';
import { fam, NFTS, START, type Nft } from './theme';

const N = NFTS.length;
const STEPS = NFTS.map((_, i) => i);
const BGS = NFTS.map((n) => n.bg);

const MODE = { duration: 480, dampingRatio: 0.88 } as const;
const FULL = { duration: 430, dampingRatio: 0.86 } as const;
const PAGE = { duration: 460, dampingRatio: 0.9 } as const;

type Mode = 'browse' | 'detail' | 'full';

/** Where things sit, in points. Measured off the reference at 393×852 and scaled. */
type Geometry = {
  W: number;
  H: number;
  side: number;
  /** Art size while browsing, and in the details. */
  B: number;
  D: number;
  /** Art centre while browsing; art top in the details. */
  cyB: number;
  topD: number;
  /** Centre-to-centre distance of neighbouring pieces while browsing. */
  pitch: number;
};

type Motion = {
  /** 0 = browsing the carousel, 1 = one piece's details. */
  m: SharedValue<number>;
  /** 0 → 1 as the art takes the whole width. */
  f: SharedValue<number>;
  /** Which piece is centred, fractional while swiping. */
  page: SharedValue<number>;
  scrollY: SharedValue<number>;
};

function lerp(a: number, b: number, t: number) {
  'worklet';
  return a + (b - a) * t;
}

function tick() {
  Haptics.selectionAsync();
}
function thud() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

function ArtVideo({ source }: { source: number }) {
  const player = useVideoPlayer(source, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
  return (
    <VideoView
      player={player}
      style={StyleSheet.absoluteFill}
      contentFit="cover"
      nativeControls={false}
      allowsPictureInPicture={false}
    />
  );
}

/**
 * One piece of art. It is the same view in all three states: a tile in the
 * carousel, the big picture above the details, and edge to edge on its own.
 * Only its transform changes, so the video never has to restart.
 */
function Art({ nft, index, g, motion }: { nft: Nft; index: number; g: Geometry; motion: Motion }) {
  const style = useAnimatedStyle(() => {
    const m = motion.m.get();
    const f = motion.f.get();
    const off = index - motion.page.get();
    const size = lerp(lerp(g.B, g.D, m), g.W, f);
    // Neighbours sit a little smaller, and move well clear once you leave the carousel.
    const s = (size / g.W) * (1 - 0.094 * Math.min(1, Math.abs(off)) * (1 - f));
    const pitch = lerp(lerp(g.pitch, g.W + 40, m), g.W + 40, f);
    const cy = lerp(lerp(g.cyB, g.topD + g.D / 2 - motion.scrollY.get(), m), g.H / 2, f);
    return {
      borderRadius: (8 * (1 - f)) / s,
      transform: [{ translateX: off * pitch }, { translateY: cy - g.W / 2 }, { scale: s }],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.art, { width: g.W, height: g.W }, style]}>
      <Image source={nft.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={0} />
      {nft.video ? <ArtVideo source={nft.video} /> : null}
    </Animated.View>
  );
}

const TITLE_H = 32;
const ROW_H = 20;

/**
 * A piece's name and collection. Centred under the art while browsing, where
 * neighbouring names crossfade in place; left-aligned and a touch larger in
 * the details, where they scroll with the page.
 */
function Title({ nft, index, g, motion }: { nft: Nft; index: number; g: Geometry; motion: Motion }) {
  const [nameW, setNameW] = useState(0);
  const [rowW, setRowW] = useState(0);
  const k = g.W / 393;

  const fade = () => {
    'worklet';
    const here = Math.max(0, 1 - Math.abs(index - motion.page.get()) * 1.6);
    return here * Math.max(0, 1 - motion.f.get() * 2.2);
  };

  const box = useAnimatedStyle(() => {
    const m = motion.m.get();
    const yB = g.cyB + g.B / 2 + 49 * k - TITLE_H / 2;
    const yD = g.topD + g.D + 26 - motion.scrollY.get();
    return {
      opacity: fade(),
      width: lerp(g.B, g.D - 92, m),
      transform: [{ translateX: lerp((g.W - g.B) / 2, g.side, m) }, { translateY: lerp(yB, yD, m) }],
    };
  });
  const name = useAnimatedStyle(() => {
    const m = motion.m.get();
    const centred = Math.max(0, (g.B - nameW * 0.9) / 2);
    return { transform: [{ translateX: centred * (1 - m) }, { scale: lerp(0.9, 1, m) }] };
  });
  const row = useAnimatedStyle(() => {
    const m = motion.m.get();
    const yB = g.cyB + g.B / 2 + 78 * k - ROW_H / 2;
    const yD = g.topD + g.D + 62 - motion.scrollY.get();
    return {
      opacity: fade(),
      transform: [
        { translateX: lerp((g.W - rowW * 0.92) / 2, g.side, m) },
        { translateY: lerp(yB, yD, m) },
        { scale: lerp(0.92, 1, m) },
      ],
    };
  });

  return (
    <>
      <Animated.View pointerEvents="none" style={[styles.titleBox, box]}>
        {/* A name too long for the space fades out at the edge instead of being cut. */}
        <MaskedView
          style={StyleSheet.absoluteFill}
          maskElement={
            <LinearGradient
              colors={['#000', '#000', 'transparent']}
              locations={[0, 0.88, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          }>
          <Animated.View style={[styles.titleInner, name]}>
            <Text style={styles.title} onLayout={(e) => setNameW(e.nativeEvent.layout.width)}>
              {nft.name}
            </Text>
          </Animated.View>
        </MaskedView>
      </Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[styles.collection, row]}
        onLayout={(e) => setRowW(e.nativeEvent.layout.width)}>
        <CollectionAvatar colors={nft.avatar} size={15} />
        <Text style={styles.collectionText}>{nft.collection}</Text>
      </Animated.View>
    </>
  );
}

/**
 * Family's NFT sheet. Details of one piece; pull down (or tap the art) and it
 * steps back into a carousel of everything you hold; tap again and the art
 * takes the whole width.
 */
export function FamilyNftsScreen() {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<Mode>('detail');
  const [index, setIndex] = useState(START);
  const [loading, setLoading] = useState(false);
  const loadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nft = NFTS[index];

  const k = W / 393;
  const side = 22.6 * k;
  const g: Geometry = {
    W,
    H,
    side,
    B: 312.5 * k,
    D: W - 2 * side,
    cyB: H * 0.4566,
    topD: insets.top + 34,
    pitch: 319 * k,
  };

  const m = useSharedValue(1);
  const f = useSharedValue(0);
  const page = useSharedValue(START);
  const scrollY = useSharedValue(0);
  const motion: Motion = { m, f, page, scrollY };
  const scroll = useAnimatedRef<Animated.ScrollView>();

  const startPage = useSharedValue(START);
  const startM = useSharedValue(0);
  /** 0 undecided, 1 sideways, 2 up and down. */
  const dir = useSharedValue(0);
  const isFull = useSharedValue(false);

  const openDetails = () => {
    setMode('detail');
    setLoading(true);
    if (loadTimer.current) clearTimeout(loadTimer.current);
    loadTimer.current = setTimeout(() => setLoading(false), 560);
    thud();
  };
  const toDetail = () => {
    m.set(withSpring(1, MODE));
    openDetails();
  };
  const toBrowse = () => {
    setMode('browse');
    m.set(withSpring(0, MODE));
    scroll.current?.scrollTo({ y: 0, animated: true });
    thud();
  };
  const openFull = () => {
    setMode('full');
    isFull.set(true);
    f.set(withSpring(1, FULL));
    thud();
  };
  const closeFull = () => {
    setMode('browse');
    isFull.set(false);
    f.set(withSpring(0, FULL));
    tick();
  };
  const backToBrowse = () => setMode('browse');

  const pan = usePanGesture({
    maxPointers: 1,
    minDistance: 8,
    onBegin: () => {
      'worklet';
      dir.set(0);
      startPage.set(page.get());
      startM.set(m.get());
    },
    onUpdate: (e) => {
      'worklet';
      if (dir.get() === 0) dir.set(Math.abs(e.translationX) > Math.abs(e.translationY) ? 1 : 2);

      if (isFull.get()) {
        // Pulled down, the art shrinks back towards its tile.
        if (dir.get() === 2) f.set(Math.min(1, Math.max(0, 1 - e.translationY / 340)));
        return;
      }
      if (dir.get() === 1) {
        let p = startPage.get() - e.translationX / g.pitch;
        if (p < 0) p *= 0.35;
        else if (p > N - 1) p = N - 1 + (p - (N - 1)) * 0.35;
        page.set(p);
      } else {
        // Pushed up, the details start to come in under your thumb.
        m.set(Math.min(1, Math.max(0, startM.get() - e.translationY / 300)));
      }
    },
    onDeactivate: (e) => {
      'worklet';
      if (isFull.get()) {
        if (dir.get() === 2 && (f.get() < 0.72 || e.velocityY > 700)) {
          isFull.set(false);
          f.set(withSpring(0, FULL));
          scheduleOnRN(backToBrowse);
        } else {
          f.set(withSpring(1, FULL));
        }
        return;
      }
      if (dir.get() === 1) {
        const from = Math.round(startPage.get());
        const flicked = Math.round(page.get() - (e.velocityX * 0.16) / g.pitch);
        const target = Math.min(N - 1, Math.max(0, Math.min(from + 1, Math.max(from - 1, flicked))));
        page.set(withSpring(target, PAGE));
        if (target !== from) scheduleOnRN(tick);
        scheduleOnRN(setIndex, target);
      } else if (m.get() > 0.3 || e.velocityY < -600) {
        m.set(withSpring(1, MODE));
        scheduleOnRN(openDetails);
      } else {
        m.set(withSpring(0, MODE));
      }
    },
  });

  const tap = useTapGesture({
    onActivate: (e) => {
      'worklet';
      if (isFull.get()) {
        scheduleOnRN(closeFull);
        return;
      }
      const onArt = Math.abs(e.x - g.W / 2) < g.B / 2 && Math.abs(e.y - g.cyB) < g.B / 2;
      if (onArt) scheduleOnRN(openFull);
    },
  });
  const gestures = useCompetingGestures(pan, tap);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.set(e.contentOffset.y);
    },
    onEndDrag: (e) => {
      // Let go while pulled down past the top: step back to the carousel.
      if (e.contentOffset.y < -54) scheduleOnRN(toBrowse);
    },
  });

  const pageStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(page.get(), STEPS, BGS),
  }));
  const tint = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(page.get(), STEPS, BGS),
  }));
  const detailStyle = useAnimatedStyle(() => ({
    opacity: interpolate(m.get(), [0.35, 1], [0, 1], 'clamp'),
    transform: [{ translateY: (1 - m.get()) * 70 }],
  }));
  const sendStyle = useAnimatedStyle(() => ({
    opacity: interpolate(m.get(), [0.3, 0.9], [0, 1], 'clamp'),
    transform: [{ translateY: (1 - m.get()) * 90 }],
  }));
  const chevron = useAnimatedStyle(() => ({
    opacity: interpolate(m.get(), [0, 0.5], [1, 0], 'clamp') * Math.max(0, 1 - f.get() * 2.2),
  }));
  const grabber = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - f.get() * 2.2) }));
  const fullBar = useAnimatedStyle(() => ({
    opacity: interpolate(f.get(), [0.45, 1], [0, 1], 'clamp'),
  }));
  const topFade = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [4, 40], [0, 1], 'clamp') * m.get(),
  }));
  const bottomFade = useAnimatedStyle(() => ({
    opacity: interpolate(m.get(), [0.5, 1], [0, 1], 'clamp'),
  }));
  // The small centred name appears once the big one has scrolled away.
  const header = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [g.D + 6, g.D + 40], [0, 1], 'clamp') * m.get(),
  }));

  const sendBottom = insets.bottom + 6;

  return (
    <Animated.View style={[styles.page, pageStyle]}>
      <StatusBar style="light" />

      <Animated.ScrollView
        ref={scroll}
        onScroll={onScroll}
        scrollEventThrottle={16}
        scrollEnabled={mode === 'detail'}
        pointerEvents={mode === 'detail' ? 'auto' : 'none'}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: g.topD + g.D + 104,
          paddingHorizontal: side,
          paddingBottom: sendBottom + 47 + 44,
        }}>
        <Pressable
          style={[styles.artTap, { top: g.topD, left: side, width: g.D, height: g.D }]}
          onPress={toBrowse}
          accessibilityRole="button"
          accessibilityLabel="Browse your NFTs"
        />
        <Animated.View style={detailStyle}>
          <View style={[styles.actions, { top: -77 }]}>
            <Pressable hitSlop={8} onPress={tick} accessibilityRole="button" accessibilityLabel="Favourite">
              <Icon sf="star.fill" ion="star" size={22} color={fam.faint} />
            </Pressable>
            <Pressable hitSlop={8} onPress={tick} accessibilityRole="button" accessibilityLabel="More">
              <Icon sf="ellipsis" ion="ellipsis-horizontal" size={19} color={fam.faint} weight="bold" />
            </Pressable>
          </View>
          <Details nft={nft} loading={loading} />
        </Animated.View>
      </Animated.ScrollView>

      {NFTS.map((item, i) => (
        <Art key={item.id} nft={item} index={i} g={g} motion={motion} />
      ))}
      {NFTS.map((item, i) => (
        <Title key={item.id} nft={item} index={i} g={g} motion={motion} />
      ))}

      {/* While browsing, one layer takes every touch: swipe, push up, tap. */}
      <GestureDetector gesture={gestures}>
        <View style={StyleSheet.absoluteFill} pointerEvents={mode === 'detail' ? 'none' : 'auto'} />
      </GestureDetector>

      {/* What scrolls away melts into the sheet's own colour, top and bottom. */}
      <Animated.View pointerEvents="none" style={[styles.topFade, { height: insets.top + 122 }, topFade]}>
        <MaskedView
          style={StyleSheet.absoluteFill}
          maskElement={
            <LinearGradient colors={['#000', '#000', 'transparent']} locations={[0, 0.72, 1]} style={StyleSheet.absoluteFill} />
          }>
          <Animated.View style={[StyleSheet.absoluteFill, tint]} />
        </MaskedView>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[styles.bottomFade, { height: sendBottom + 47 + 40 }, bottomFade]}>
        <MaskedView
          style={StyleSheet.absoluteFill}
          maskElement={
            <LinearGradient colors={['transparent', '#000', '#000']} locations={[0, 0.42, 1]} style={StyleSheet.absoluteFill} />
          }>
          <Animated.View style={[StyleSheet.absoluteFill, tint]} />
        </MaskedView>
      </Animated.View>

      <Animated.View pointerEvents="none" style={[styles.header, { top: insets.top + 31 }, header]}>
        <Text style={styles.headerName} numberOfLines={1}>
          {nft.name}
        </Text>
        <View style={styles.headerRow}>
          <CollectionAvatar colors={nft.avatar} size={15} />
          <Text style={styles.collectionText}>{nft.collection}</Text>
        </View>
      </Animated.View>

      <Animated.View pointerEvents="none" style={[styles.grabber, { top: insets.top + 5 }, grabber]} />

      <Animated.View style={[styles.chevron, { bottom: insets.bottom - 6 }, chevron]} pointerEvents={mode === 'browse' ? 'auto' : 'none'}>
        <Pressable onPress={toDetail} hitSlop={16} accessibilityRole="button" accessibilityLabel="Show details">
          <Icon sf="chevron.compact.up" ion="chevron-up" size={36} color="#6F6871" weight="medium" />
        </Pressable>
      </Animated.View>

      <Animated.View
        style={[styles.send, { left: side, right: side, bottom: sendBottom, backgroundColor: nft.deep }, sendStyle]}
        pointerEvents={mode === 'detail' ? 'auto' : 'none'}>
        <Pressable
          style={styles.sendPress}
          onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}
          accessibilityRole="button"
          accessibilityLabel="Send">
          <Text style={styles.sendText}>Send</Text>
        </Pressable>
      </Animated.View>

      <Animated.View style={[styles.fullBar, { top: insets.top + 12 }, fullBar]} pointerEvents={mode === 'full' ? 'box-none' : 'none'}>
        <Pressable hitSlop={12} onPress={tick} accessibilityRole="button" accessibilityLabel="More">
          <Icon sf="ellipsis" ion="ellipsis-horizontal" size={20} color="#FFFFFF" weight="bold" />
        </Pressable>
        <Pressable hitSlop={12} onPress={closeFull} accessibilityRole="button" accessibilityLabel="Close">
          <Icon sf="xmark" ion="close" size={17} color="#FFFFFF" weight="bold" />
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  art: {
    position: 'absolute',
    left: 0,
    top: 0,
    overflow: 'hidden',
    borderCurve: 'continuous',
    backgroundColor: '#15131A',
  },
  artTap: {
    position: 'absolute',
  },
  titleBox: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: TITLE_H,
    overflow: 'hidden',
  },
  titleInner: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 1200,
    height: TITLE_H,
    flexDirection: 'row',
    alignItems: 'center',
    transformOrigin: 'left center',
  },
  title: {
    color: fam.text,
    fontSize: 25.5,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  collection: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: ROW_H,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    transformOrigin: 'left center',
  },
  collectionText: {
    color: fam.muted,
    fontSize: 17.5,
  },
  actions: {
    position: 'absolute',
    right: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  topFade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  bottomFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  header: {
    position: 'absolute',
    left: 40,
    right: 40,
    alignItems: 'center',
    gap: 3,
  },
  headerName: {
    color: fam.text,
    fontSize: 19,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  grabber: {
    position: 'absolute',
    alignSelf: 'center',
    width: 36,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  chevron: {
    position: 'absolute',
    alignSelf: 'center',
  },
  send: {
    position: 'absolute',
    height: 47,
    borderRadius: 23.5,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  sendPress: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  fullBar: {
    position: 'absolute',
    left: 25,
    right: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
