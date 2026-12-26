import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, useNativeGesture, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  FadeIn,
  FadeOut,
  scrollTo,
  useAnimatedProps,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type AnimatedRef,
  type SharedValue,
} from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { dollars, LAST, shoes, type Shoe } from './data';
import { Glow } from './lights';
import { Scrubber } from './scrubber';
import { GAP, mono, sans, SCRUBBER, SHOE_RATIO, STEP, type Layout } from './theme';

/** Pulled down further than this, or thrown faster, the page goes. */
const DISMISS = 130;
const FLICK = 900;
/** Close enough to its place to be used: the last points of the slide take as long as the rest of it. */
const LANDED = 12;

type Props = {
  l: Layout;
  open: boolean;
  at: number;
  /** The shoes whose price has come in. */
  priced: ReadonlySet<number>;
  /** How far down the page is: 0 covers the grid, the screen's height is gone. */
  y: SharedValue<number>;
  /** Not in use yet, only being drawn for the first time. */
  warming: SharedValue<boolean>;
  current: SharedValue<number>;
  pager: AnimatedRef<Animated.ScrollView>;
  strip: AnimatedRef<Animated.ScrollView>;
  /** Another shoe crossed the middle. Runs on the UI thread. */
  onCross: (at: number) => void;
  /** Let go after a pull. Runs on the UI thread. */
  onRelease: (leave: boolean, velocity: number) => void;
  onClose: () => void;
};

/** The black page: every shoe in the pack in one tall pager, and the wheel that runs along with it. */
export const Page = memo(function Page({ l, open, at, priced, y, warming, current, pager, strip, onCross, onRelease, onClose }: Props) {
  const pagerY = useSharedValue(0);
  const stripY = useSharedValue(0);
  /** Which of the two a finger moved last. The other one only follows. */
  const wheel = useSharedValue(false);
  const holding = useSharedValue(false);
  const from = useSharedValue({ finger: 0, y: 0 });

  const onPager = useAnimatedScrollHandler({
    onBeginDrag: () => {
      wheel.set(false);
    },
    onScroll: (e) => {
      pagerY.set(e.contentOffset.y);
      if (wheel.get()) return;
      // As it crosses the middle, not when it comes to rest: caught by the next flick, it never would.
      const next = Math.min(LAST, Math.max(0, Math.round(e.contentOffset.y / l.pitch)));
      if (next === current.get()) return;
      current.set(next);
      scrollTo(strip, 0, next * STEP, false);
      onCross(next);
    },
  });
  const onStrip = useAnimatedScrollHandler({
    onBeginDrag: () => {
      wheel.set(true);
      // Stops a flick that is still running, on the shoe it had got to.
      scrollTo(pager, 0, current.get() * l.pitch, false);
    },
    onScroll: (e) => {
      stripY.set(e.contentOffset.y);
      if (!wheel.get()) return;
      const next = Math.min(LAST, Math.max(0, Math.round(e.contentOffset.y / STEP)));
      if (next === current.get()) return;
      current.set(next);
      // Turning the wheel swaps the shoe on the spot; nothing slides.
      scrollTo(pager, 0, next * l.pitch, false);
      onCross(next);
    },
  });
  const onPick = (i: number) => {
    wheel.set(true);
    strip.current?.scrollTo({ y: i * STEP, animated: true });
  };

  // Runs alongside the pager, and takes over when the first shoe is pulled
  // further down or when the page is caught on its way.
  const scroll = useNativeGesture({});
  const letGo = (velocity: number) => {
    'worklet';
    if (!holding.get()) return;
    holding.set(false);
    onRelease(velocity > FLICK || (y.get() > DISMISS && velocity > -FLICK), velocity);
  };
  const pull = usePanGesture({
    simultaneousWith: scroll,
    activeOffsetY: [-8, 8],
    failOffsetX: [-30, 30],
    onUpdate: (e) => {
      'worklet';
      if (!holding.get()) {
        if (y.get() < LANDED && (pagerY.get() > 0.5 || e.velocityY <= 0)) return;
        holding.set(true);
        from.set({ finger: e.translationY, y: y.get() });
        return;
      }
      const f = from.get();
      y.set(Math.max(0, f.y + e.translationY - f.finger));
    },
    onDeactivate: (e) => {
      'worklet';
      letGo(e.velocityY);
    },
    onFinalize: () => {
      'worklet';
      letGo(0);
    },
  });

  const cover = useAnimatedStyle(() => (warming.get() ? { opacity: 0.011, transform: [{ translateY: 0 }] } : { opacity: 1, transform: [{ translateY: y.get() }] }));
  // Off the end it gives; at the first shoe a pull belongs to the page.
  const scrolling = useAnimatedProps(() => ({ scrollEnabled: y.get() < LANDED && !holding.get(), bounces: pagerY.get() > 24 }));

  return (
    <Animated.View style={[styles.cover, cover]} pointerEvents={open ? 'auto' : 'none'} accessibilityViewIsModal={open} accessibilityElementsHidden={!open}>
      <Glow width={l.W} height={l.H} />
      <GestureDetector gesture={pull}>
        <View style={styles.fill}>
          <GestureDetector gesture={scroll}>
            <Animated.ScrollView
              ref={pager}
              onScroll={onPager}
              animatedProps={scrolling}
              scrollEventThrottle={1}
              snapToInterval={l.pitch}
              disableIntervalMomentum
              decelerationRate="fast"
              showsVerticalScrollIndicator={false}
              contentInsetAdjustmentBehavior="never"
              scrollsToTop={false}
              contentContainerStyle={{ paddingTop: l.cardTop, paddingBottom: l.H - l.cardTop - l.cardH }}>
              {shoes.map((shoe, i) => (
                <ShoeCard key={shoe.id} shoe={shoe} i={i} l={l} here={i === at} priced={priced.has(i)} pagerY={pagerY} />
              ))}
            </Animated.ScrollView>
          </GestureDetector>
        </View>
      </GestureDetector>
      <LinearGradient colors={['#000', 'rgba(0,0,0,0)']} locations={[0.3, 1]} style={[styles.shade, { top: 0, height: l.top + 14 }]} pointerEvents="none" />
      <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.92)']} style={[styles.shade, { bottom: 0, height: 116 }]} pointerEvents="none" />
      <Scrubber at={at} top={l.cardTop + l.cardH / 2 - SCRUBBER.height / 2} strip={strip} stripY={stripY} onScroll={onStrip} onPick={onPick} />
      <Pressable style={[styles.close, { top: l.top + 15.5 }]} hitSlop={10} accessibilityRole="button" accessibilityLabel="Close" onPress={onClose}>
        <Icon sf="xmark" ion="close" size={10.5} color="#fff" weight="semibold" />
      </Pressable>
    </Animated.View>
  );
});

type CardProps = { shoe: Shoe; i: number; l: Layout; here: boolean; priced: boolean; pagerY: SharedValue<number> };

const ShoeCard = memo(function ShoeCard({ shoe, i, l, here, priced, pagerY }: CardProps) {
  const [wanted, setWanted] = useState(false);
  const [facts, setFacts] = useState(false);
  // The neighbours are the same card, further from the middle. Read off the soles in the recording.
  const dim = useAnimatedStyle(() => {
    const d = Math.abs(pagerY.get() / l.pitch - i);
    return { opacity: d > 0.8 ? 0.22 : Math.max(0.22, Math.cos(1.7 * d)) };
  });
  const height = l.shoe * SHOE_RATIO;
  // On the grid the soles line up; here each shoe is centred by its own height, so a slip-on sits higher.
  const sole = l.cardH / 2 + (l.shoe * shoe.tall) / 720 / 2;
  return (
    <Animated.View style={[{ height: l.cardH, marginBottom: i === LAST ? 0 : GAP }, dim]} accessibilityElementsHidden={!here}>
      <View style={styles.frame} pointerEvents="none" />
      <Text style={[styles.name, { width: l.W - 226 }]} numberOfLines={2}>
        {shoe.name}
      </Text>
      <View style={styles.top}>
        <Pressable style={styles.facts} hitSlop={6} accessibilityRole="button" accessibilityLabel="Facts" accessibilityState={{ expanded: facts }} onPress={() => setFacts((f) => !f)}>
          <Text style={styles.factsText}>Facts</Text>
        </Pressable>
        <Pressable style={styles.share} hitSlop={6} accessibilityRole="button" accessibilityLabel="Share" onPress={() => Share.share({ message: shoe.name }).catch(() => {})}>
          <Icon sf="arrowshape.turn.up.right.fill" ion="arrow-redo" size={12.5} color="#fff" weight="bold" />
        </Pressable>
      </View>
      <Image
        source={shoe.big}
        style={{ position: 'absolute', left: (l.W - l.shoe) / 2 + 1.4, top: sole - height, width: l.shoe, height }}
        contentFit="fill"
        priority="high"
        accessibilityLabel={shoe.name}
      />
      {facts ? (
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(140)} style={[styles.sheet, { top: l.cardH / 2 + 76 }]}>
          <Fact label="STYLE" value={shoe.style} />
          <Fact label="COLOR" value={shoe.color.toUpperCase()} />
        </Animated.View>
      ) : null}
      <Pressable style={styles.want} hitSlop={6} accessibilityRole="button" accessibilityLabel="Want" accessibilityState={{ selected: wanted }} onPress={() => setWanted((w) => !w)}>
        <Icon sf={wanted ? 'heart.fill' : 'heart'} ion={wanted ? 'heart' : 'heart-outline'} size={13} color="#fff" weight="semibold" />
        <Text style={styles.wantText}>Want</Text>
      </Pressable>
      <Pressable style={styles.buy} accessibilityRole="button" accessibilityLabel={priced ? `Buy now, ${dollars(shoe.price)}` : 'Buy now'}>
        <Text style={styles.buyText}>
          {priced ? 'Buy Now: ' : 'Buy Now'}
          {priced ? <Text style={styles.buyPrice}>{dollars(shoe.price)}</Text> : null}
        </Text>
      </Pressable>
    </Animated.View>
  );
});

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={[styles.factText, styles.factLabel]}>{label}</Text>
      <Text style={styles.factText}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  cover: { ...StyleSheet.absoluteFill, backgroundColor: '#000', overflow: 'hidden' },
  shade: { position: 'absolute', left: 0, right: 0 },
  close: { position: 'absolute', right: 15, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(66,66,68,0.62)' },
  frame: { position: 'absolute', left: 33, right: 31, top: 0, bottom: 0, borderRadius: 23, borderCurve: 'continuous', borderWidth: 0.8, borderColor: 'rgba(255,255,255,0.055)' },
  name: { position: 'absolute', left: 57, top: 22, fontFamily: sans.medium, fontSize: 12.6, lineHeight: 19.5, color: 'rgba(255,255,255,0.47)' },
  top: { position: 'absolute', right: 55, top: 24, flexDirection: 'row', gap: 10 },
  facts: { height: 27.6, width: 50.5, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.08)' },
  factsText: { fontFamily: sans.semibold, fontSize: 11.3, color: 'rgba(255,255,255,0.93)' },
  share: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.08)' },
  sheet: { position: 'absolute', left: 84, right: 84, gap: 7 },
  fact: { flexDirection: 'row', justifyContent: 'space-between' },
  factText: { fontSize: 10, color: 'rgba(255,255,255,0.78)', ...mono.medium },
  factLabel: { color: 'rgba(255,255,255,0.38)' },
  want: { position: 'absolute', left: 57, bottom: 24.3, height: 28, width: 60, borderRadius: 5.5, borderCurve: 'continuous', flexDirection: 'row', gap: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.115)' },
  wantText: { fontFamily: sans.semibold, fontSize: 10, color: '#fff' },
  buy: { position: 'absolute', right: 55, bottom: 24, height: 37, paddingHorizontal: 19, borderRadius: 18.5, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.13)' },
  buyText: { fontFamily: sans.medium, fontSize: 13, color: 'rgba(255,255,255,0.88)' },
  buyPrice: { fontFamily: sans.semibold, color: '#fff' },
});
